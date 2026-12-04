const assert = require('node:assert/strict');
const { BeforeAll, AfterAll, Before, After, Given, When, Then } = require('@cucumber/cucumber');
const { chromium } = require('playwright-core');

const baseUrl = process.env.LANDING_URL || 'http://127.0.0.1:4321';
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let browser;

BeforeAll(async function () {
  browser = await chromium.launch({ headless: true, executablePath: chromePath });
});

AfterAll(async function () {
  await browser?.close();
});

Before(async function () {
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
});

After(async function () {
  await this.context?.close();
});

async function sectionText(world) {
  assert.ok(world.section, 'The scenario must open a landing section first.');
  return world.section.innerText();
}

Given('the ElectroLink landing page is available', async function () {
  const response = await this.page.goto(baseUrl, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  assert.match(await this.page.title(), /ElectroLink/i);
});

When('the visitor opens the {string} section of the landing page', async function (name) {
  const selectors = {
    main: 'main > section:first-of-type',
    problem: '#problem',
    'worker benefits': '#safety',
    'manager benefits': '#management',
    'how it works': '#ecosystem',
    plans: '#pricing',
  };
  assert.ok(selectors[name], `Unknown landing section: ${name}`);
  this.section = this.page.locator(selectors[name]);
  assert.equal(await this.section.count(), 1);
  await this.section.scrollIntoViewIfNeeded();
});

Then('the page describes continuous electrical monitoring', async function () {
  assert.match(await sectionText(this), /monitoreo eléctrico IoT en tiempo real/i);
});

Then('the page exposes a link to the web application', async function () {
  assert.ok(await this.page.locator('a[data-webapp-link]').count() > 0);
});

Then('the page shows electrical risk figures', async function () {
  const evidence = this.section.locator('[data-electrical-risk-evidence]');
  assert.equal(await evidence.count(), 1, 'The problem section needs a sourced risk figure.');
  assert.match(await evidence.innerText(), /\b\d+\s+trabajadores fallecieron\b/i);
  assert.match(await evidence.getByRole('link').getAttribute('href'), /^https:\/\/www\.gob\.pe\/institucion\/sunafil\//);
});

Then('the page shows the operational consequences for quick-service restaurants', async function () {
  assert.ok((await this.section.getByText('Consecuencia:').count()) >= 3);
  assert.match(await sectionText(this), /ventas perdidas|parada|cierre temporal/i);
});

Then('the page explains the early warning capability', async function () {
  assert.match(await sectionText(this), /alertas tempranas|alarma/i);
});

Then('the page explains the safe action protocol', async function () {
  assert.match(await sectionText(this), /Protocolo Seguro para Limpiar/i);
});

Then('the page explains the energy savings', async function () {
  assert.match(await sectionText(this), /costo por equipo|consumo fuera de horario/i);
});

Then('the page explains the operational continuity', async function () {
  assert.match(await sectionText(this), /continuidad operativa/i);
});

Then('the page explains the measurement cycle', async function () {
  assert.match(await sectionText(this), /sensores miden|sensores de pinza/i);
  assert.match(await sectionText(this), /gateway|telemetría/i);
});

Then('the page explains how alerts are generated', async function () {
  assert.match(await sectionText(this), /alarma|alerta/i);
});

Then('the page shows one subscription plan per store', async function () {
  assert.match(await sectionText(this), /local \/ mes|por local/i);
});

Then('the page shows the evidence available for regulatory inspections', async function () {
  assert.match(await sectionText(this), /SUNAFIL|INDECI|auditoría/i);
});

When('the visitor submits the demonstration request with invalid contact data', async function () {
  const form = this.page.locator('[data-demo-form]');
  await form.locator('[name=name]').fill('María Pérez');
  await form.locator('[name=email]').fill('manager@');
  await form.locator('[name=chain]').fill('Cadena de prueba');
  await form.locator('[name=phone]').fill('12345');
  await form.locator('[name=locations]').selectOption({ index: 1 });
  await form.locator('[data-form-submit]').click();
});

Then('the page shows validation errors for the invalid fields', async function () {
  const form = this.page.locator('[data-demo-form]');
  assert.equal(await form.locator('[data-error-for=email]').isVisible(), true);
  assert.equal(await form.locator('[data-error-for=phone]').isVisible(), true);
});

Then('the page keeps the entered data for correction', async function () {
  const form = this.page.locator('[data-demo-form]');
  assert.equal(await form.locator('[name=email]').inputValue(), 'manager@');
  assert.equal(await form.locator('[name=phone]').inputValue(), '12345');
});

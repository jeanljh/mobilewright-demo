import { expect } from '@mobilewright/test';
import type { Locator } from '@mobilewright/core';
import type { Severity } from '../../shared/apiTypes';
import { CHECKLIST, MEASUREMENTS } from '../../shared/rules';
import { TestIDs } from '../../shared/testIDs';
import { scribble, scrollTo, typeInto } from '../support/actions';
import { WorkOrderScreen } from './WorkOrderScreen';
import { ScreenObject } from './ScreenObject';

const ids = TestIDs.inspection;

type CheckId = (typeof CHECKLIST)[number]['id'];

export class InspectionScreen extends ScreenObject {
  readonly step = this.screen.getByTestId(ids.step);
  readonly next = this.screen.getByTestId(ids.next);
  readonly windSpeed = this.screen.getByTestId(ids.windSpeed);
  readonly windLockout = this.screen.getByTestId(ids.windLockout);
  readonly rotorLocked = this.screen.getByRole('switch', { name: 'Rotor is locked' });
  readonly measurementNote = this.screen.getByTestId(ids.measurementNote);
  readonly blade = this.screen.getByTestId(ids.blade);
  readonly zoom = this.screen.getByTestId(ids.zoom);
  readonly pinCount = this.screen.getByTestId(ids.pinCount);
  readonly signaturePad = this.screen.getByTestId(ids.signaturePad);
  readonly signatureStatus = this.screen.getByTestId(ids.signatureStatus);
  readonly clearSignature = this.screen.getByTestId(ids.clearSignature);
  readonly submit = this.screen.getByTestId(ids.submit);

  pass = (id: CheckId) => this.screen.getByTestId(ids.pass(id));
  fail = (id: CheckId) => this.screen.getByTestId(ids.fail(id));
  severity = (id: CheckId, level: Severity) => this.screen.getByTestId(ids.severity(id, level));
  notes = (id: CheckId) => this.screen.getByTestId(ids.notes(id));
  measurement = (id: string) => this.screen.getByTestId(ids.measurement(id));
  measurementError = (id: string) => this.screen.getByTestId(ids.measurementError(id));
  pin = (number: number) => this.screen.getByTestId(ids.pin(number));

  /** Opens the wizard for a work order that is ready to inspect. */
  async open(workOrderId: string) {
    const order = new WorkOrderScreen(this.screen, this.device);
    await order.open(workOrderId);
    await order.inspectionButton.tap();
    await expect(this.step).toBeVisible();
  }

  async expectStep(number: number) {
    await expect(this.step).toContainText(`Step ${number} of 5`);
  }

  async type(field: Locator, text: string) {
    await typeInto(this.screen, field, text);
  }

  async fillConditions(windSpeed: string) {
    await this.type(this.windSpeed, windSpeed);
    await this.rotorLocked.check();
  }

  async passAll(checks: CheckId[] = CHECKLIST.map(item => item.id)) {
    for (const id of checks) {
      await scrollTo(this.screen, this.pass(id));
      await this.pass(id).tap();
    }
  }

  async failCheck(id: CheckId, severity: Severity, notes: string) {
    await scrollTo(this.screen, this.fail(id));
    await this.fail(id).tap();
    await scrollTo(this.screen, this.severity(id, severity));
    await this.severity(id, severity).tap();
    await scrollTo(this.screen, this.notes(id));
    await this.type(this.notes(id), notes);
  }

  async fillMeasurements(readings: Record<string, string> = {}) {
    const values: Record<string, string> = {
      pitch: '2',
      'gearbox-temp': '54',
      'brake-pad': '12',
      ...readings,
    };
    for (const { id } of MEASUREMENTS) {
      await this.type(this.measurement(id), values[id]);
    }
  }

  async sign() {
    await scribble(this.screen, this.signaturePad);
    await expect(this.signatureStatus).toHaveText('Signed');
  }

  /** From the sign-off step: sign, submit, land on the sync queue. */
  async signAndSubmit() {
    await this.sign();
    await this.submit.tap();
    await expect(this.screen.getByTestId(TestIDs.sync.title)).toBeVisible();
  }

  /** Walks the whole wizard from step one, with everything passing. */
  async completeAndSubmit() {
    await this.fillConditions('7');
    await this.next.tap();
    await this.passAll();
    await this.next.tap();
    await this.fillMeasurements();
    await this.next.tap();
    await this.expectStep(4);
    await this.next.tap();
    await this.signAndSubmit();
  }
}

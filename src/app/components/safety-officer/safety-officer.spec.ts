import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SafetyOfficer } from './safety-officer';

describe('SafetyOfficer', () => {
  let component: SafetyOfficer;
  let fixture: ComponentFixture<SafetyOfficer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SafetyOfficer],
    }).compileComponents();

    fixture = TestBed.createComponent(SafetyOfficer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

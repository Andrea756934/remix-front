import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CambioPasswordModalComponent } from './cambio-password-modal.component';

describe('CambioPasswordModalComponent', () => {
  let component: CambioPasswordModalComponent;
  let fixture: ComponentFixture<CambioPasswordModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CambioPasswordModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CambioPasswordModalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

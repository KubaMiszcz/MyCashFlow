import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';

@Component({ selector: 'app-nav-bar', template: '' })
class NavBarStubComponent { }

@Component({ selector: 'app-footer', template: '' })
class FooterStubComponent { }

@Component({ selector: 'app-info-card-modal', template: '' })
class InfoCardModalStubComponent { }

describe('AppComponent', () => {
  let navigate: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      declarations: [
        AppComponent,
        NavBarStubComponent,
        FooterStubComponent,
        InfoCardModalStubComponent,
      ],
    }).compileComponents();

    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should start on the player info page', () => {
    TestBed.createComponent(AppComponent);
    expect(navigate).toHaveBeenCalledWith(['/player-info']);
  });

  it('should render the application layout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    for (const selector of ['app-nav-bar', 'router-outlet', 'app-footer', 'app-info-card-modal']) {
      expect(compiled.querySelector(selector)).withContext(selector).not.toBeNull();
    }
  });
});

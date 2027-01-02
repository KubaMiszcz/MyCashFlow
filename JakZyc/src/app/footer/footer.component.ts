import { Component, ChangeDetectionStrategy } from '@angular/core';
import { APP_VERSION } from '../models/constants/app-version';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  version = APP_VERSION;

}

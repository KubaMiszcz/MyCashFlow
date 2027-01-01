import { Component, OnInit } from '@angular/core';
import { APP_VERSION } from '../models/constants/app-version';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  version = APP_VERSION;

  constructor() { }

  ngOnInit(): void {
  }

}

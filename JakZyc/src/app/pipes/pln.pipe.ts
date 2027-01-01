import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: false,
  name: 'plnPipe',
})
export class PlnPipePipe implements PipeTransform {
  transform(value: any): string {
    return Math.round(value) + ' PLN';
  }
}

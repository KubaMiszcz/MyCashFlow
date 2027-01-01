import { Injectable } from '@angular/core';



@Injectable({
  providedIn: 'root'
})
export class HelperService {

  constructor() { }

  sumValues(list: { value: number }[]) {
    return list.reduce((sum, current) => sum + current.value, 0);
  }

  sumProperties(list: readonly any[], propName: string) {
    return list.reduce((sum, current) => sum + current[propName], 0);
  }
}

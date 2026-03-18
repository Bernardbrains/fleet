import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IRoutePoint, NewRoutePoint } from '../route-point.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IRoutePoint for edit and NewRoutePointFormGroupInput for create.
 */
type RoutePointFormGroupInput = IRoutePoint | PartialWithRequiredKeyOf<NewRoutePoint>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IRoutePoint | NewRoutePoint> = Omit<T, 'expectedArrivalTime'> & {
  expectedArrivalTime?: string | null;
};

type RoutePointFormRawValue = FormValueOf<IRoutePoint>;

type NewRoutePointFormRawValue = FormValueOf<NewRoutePoint>;

type RoutePointFormDefaults = Pick<NewRoutePoint, 'id' | 'expectedArrivalTime'>;

type RoutePointFormGroupContent = {
  id: FormControl<RoutePointFormRawValue['id'] | NewRoutePoint['id']>;
  sequence: FormControl<RoutePointFormRawValue['sequence']>;
  latitude: FormControl<RoutePointFormRawValue['latitude']>;
  longitude: FormControl<RoutePointFormRawValue['longitude']>;
  expectedArrivalTime: FormControl<RoutePointFormRawValue['expectedArrivalTime']>;
};

export type RoutePointFormGroup = FormGroup<RoutePointFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class RoutePointFormService {
  createRoutePointFormGroup(routePoint?: RoutePointFormGroupInput): RoutePointFormGroup {
    const routePointRawValue = this.convertRoutePointToRoutePointRawValue({
      ...this.getFormDefaults(),
      ...(routePoint ?? { id: null }),
    });
    return new FormGroup<RoutePointFormGroupContent>({
      id: new FormControl(
        { value: routePointRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      sequence: new FormControl(routePointRawValue.sequence, {
        validators: [Validators.required],
      }),
      latitude: new FormControl(routePointRawValue.latitude, {
        validators: [Validators.required],
      }),
      longitude: new FormControl(routePointRawValue.longitude, {
        validators: [Validators.required],
      }),
      expectedArrivalTime: new FormControl(routePointRawValue.expectedArrivalTime),
    });
  }

  getRoutePoint(form: RoutePointFormGroup): IRoutePoint | NewRoutePoint {
    return this.convertRoutePointRawValueToRoutePoint(form.getRawValue() as RoutePointFormRawValue | NewRoutePointFormRawValue);
  }

  resetForm(form: RoutePointFormGroup, routePoint: RoutePointFormGroupInput): void {
    const routePointRawValue = this.convertRoutePointToRoutePointRawValue({ ...this.getFormDefaults(), ...routePoint });
    form.reset({
      ...routePointRawValue,
      id: { value: routePointRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): RoutePointFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      expectedArrivalTime: currentTime,
    };
  }

  private convertRoutePointRawValueToRoutePoint(
    rawRoutePoint: RoutePointFormRawValue | NewRoutePointFormRawValue,
  ): IRoutePoint | NewRoutePoint {
    return {
      ...rawRoutePoint,
      expectedArrivalTime: dayjs(rawRoutePoint.expectedArrivalTime, DATE_TIME_FORMAT),
    };
  }

  private convertRoutePointToRoutePointRawValue(
    routePoint: IRoutePoint | (Partial<NewRoutePoint> & RoutePointFormDefaults),
  ): RoutePointFormRawValue | PartialWithRequiredKeyOf<NewRoutePointFormRawValue> {
    return {
      ...routePoint,
      expectedArrivalTime: routePoint.expectedArrivalTime ? routePoint.expectedArrivalTime.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}

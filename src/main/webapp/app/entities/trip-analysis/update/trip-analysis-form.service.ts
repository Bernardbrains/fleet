import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ITripAnalysis, NewTripAnalysis } from '../trip-analysis.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITripAnalysis for edit and NewTripAnalysisFormGroupInput for create.
 */
type TripAnalysisFormGroupInput = ITripAnalysis | PartialWithRequiredKeyOf<NewTripAnalysis>;

type TripAnalysisFormDefaults = Pick<NewTripAnalysis, 'id'>;

type TripAnalysisFormGroupContent = {
  id: FormControl<ITripAnalysis['id'] | NewTripAnalysis['id']>;
  deviationDistance: FormControl<ITripAnalysis['deviationDistance']>;
  deviationTime: FormControl<ITripAnalysis['deviationTime']>;
  efficiencyScore: FormControl<ITripAnalysis['efficiencyScore']>;
  fuelEfficiency: FormControl<ITripAnalysis['fuelEfficiency']>;
  riskScore: FormControl<ITripAnalysis['riskScore']>;
  expectedVsActualScore: FormControl<ITripAnalysis['expectedVsActualScore']>;
};

export type TripAnalysisFormGroup = FormGroup<TripAnalysisFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class TripAnalysisFormService {
  createTripAnalysisFormGroup(tripAnalysis?: TripAnalysisFormGroupInput): TripAnalysisFormGroup {
    const tripAnalysisRawValue = {
      ...this.getFormDefaults(),
      ...(tripAnalysis ?? { id: null }),
    };
    return new FormGroup<TripAnalysisFormGroupContent>({
      id: new FormControl(
        { value: tripAnalysisRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      deviationDistance: new FormControl(tripAnalysisRawValue.deviationDistance),
      deviationTime: new FormControl(tripAnalysisRawValue.deviationTime),
      efficiencyScore: new FormControl(tripAnalysisRawValue.efficiencyScore),
      fuelEfficiency: new FormControl(tripAnalysisRawValue.fuelEfficiency),
      riskScore: new FormControl(tripAnalysisRawValue.riskScore),
      expectedVsActualScore: new FormControl(tripAnalysisRawValue.expectedVsActualScore),
    });
  }

  getTripAnalysis(form: TripAnalysisFormGroup): ITripAnalysis | NewTripAnalysis {
    return form.getRawValue() as ITripAnalysis | NewTripAnalysis;
  }

  resetForm(form: TripAnalysisFormGroup, tripAnalysis: TripAnalysisFormGroupInput): void {
    const tripAnalysisRawValue = { ...this.getFormDefaults(), ...tripAnalysis };
    form.reset({
      ...tripAnalysisRawValue,
      id: { value: tripAnalysisRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): TripAnalysisFormDefaults {
    return {
      id: null,
    };
  }
}

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { IVehicleState } from '../vehicle-state.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../vehicle-state.test-samples';

import { RestVehicleState, VehicleStateService } from './vehicle-state.service';

const requireRestSample: RestVehicleState = {
  ...sampleWithRequiredData,
  timestamp: sampleWithRequiredData.timestamp?.toJSON(),
};

describe('VehicleState Service', () => {
  let service: VehicleStateService;
  let httpMock: HttpTestingController;
  let expectedResult: IVehicleState | IVehicleState[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(VehicleStateService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a VehicleState', () => {
      const vehicleState = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(vehicleState).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a VehicleState', () => {
      const vehicleState = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(vehicleState).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a VehicleState', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of VehicleState', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a VehicleState', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addVehicleStateToCollectionIfMissing', () => {
      it('should add a VehicleState to an empty array', () => {
        const vehicleState: IVehicleState = sampleWithRequiredData;
        expectedResult = service.addVehicleStateToCollectionIfMissing([], vehicleState);
        expect(expectedResult).toEqual([vehicleState]);
      });

      it('should not add a VehicleState to an array that contains it', () => {
        const vehicleState: IVehicleState = sampleWithRequiredData;
        const vehicleStateCollection: IVehicleState[] = [
          {
            ...vehicleState,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addVehicleStateToCollectionIfMissing(vehicleStateCollection, vehicleState);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a VehicleState to an array that doesn't contain it", () => {
        const vehicleState: IVehicleState = sampleWithRequiredData;
        const vehicleStateCollection: IVehicleState[] = [sampleWithPartialData];
        expectedResult = service.addVehicleStateToCollectionIfMissing(vehicleStateCollection, vehicleState);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(vehicleState);
      });

      it('should add only unique VehicleState to an array', () => {
        const vehicleStateArray: IVehicleState[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const vehicleStateCollection: IVehicleState[] = [sampleWithRequiredData];
        expectedResult = service.addVehicleStateToCollectionIfMissing(vehicleStateCollection, ...vehicleStateArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const vehicleState: IVehicleState = sampleWithRequiredData;
        const vehicleState2: IVehicleState = sampleWithPartialData;
        expectedResult = service.addVehicleStateToCollectionIfMissing([], vehicleState, vehicleState2);
        expect(expectedResult).toEqual([vehicleState, vehicleState2]);
      });

      it('should accept null and undefined values', () => {
        const vehicleState: IVehicleState = sampleWithRequiredData;
        expectedResult = service.addVehicleStateToCollectionIfMissing([], null, vehicleState, undefined);
        expect(expectedResult).toEqual([vehicleState]);
      });

      it('should return initial array if no VehicleState is added', () => {
        const vehicleStateCollection: IVehicleState[] = [sampleWithRequiredData];
        expectedResult = service.addVehicleStateToCollectionIfMissing(vehicleStateCollection, undefined, null);
        expect(expectedResult).toEqual(vehicleStateCollection);
      });
    });

    describe('compareVehicleState', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareVehicleState(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 16785 };
        const entity2 = null;

        const compareResult1 = service.compareVehicleState(entity1, entity2);
        const compareResult2 = service.compareVehicleState(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 16785 };
        const entity2 = { id: 9796 };

        const compareResult1 = service.compareVehicleState(entity1, entity2);
        const compareResult2 = service.compareVehicleState(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 16785 };
        const entity2 = { id: 16785 };

        const compareResult1 = service.compareVehicleState(entity1, entity2);
        const compareResult2 = service.compareVehicleState(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

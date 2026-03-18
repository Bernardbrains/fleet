import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ICargoEvent } from '../cargo-event.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../cargo-event.test-samples';

import { CargoEventService, RestCargoEvent } from './cargo-event.service';

const requireRestSample: RestCargoEvent = {
  ...sampleWithRequiredData,
  timestamp: sampleWithRequiredData.timestamp?.toJSON(),
};

describe('CargoEvent Service', () => {
  let service: CargoEventService;
  let httpMock: HttpTestingController;
  let expectedResult: ICargoEvent | ICargoEvent[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(CargoEventService);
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

    it('should create a CargoEvent', () => {
      const cargoEvent = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(cargoEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a CargoEvent', () => {
      const cargoEvent = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(cargoEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a CargoEvent', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of CargoEvent', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a CargoEvent', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addCargoEventToCollectionIfMissing', () => {
      it('should add a CargoEvent to an empty array', () => {
        const cargoEvent: ICargoEvent = sampleWithRequiredData;
        expectedResult = service.addCargoEventToCollectionIfMissing([], cargoEvent);
        expect(expectedResult).toEqual([cargoEvent]);
      });

      it('should not add a CargoEvent to an array that contains it', () => {
        const cargoEvent: ICargoEvent = sampleWithRequiredData;
        const cargoEventCollection: ICargoEvent[] = [
          {
            ...cargoEvent,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addCargoEventToCollectionIfMissing(cargoEventCollection, cargoEvent);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a CargoEvent to an array that doesn't contain it", () => {
        const cargoEvent: ICargoEvent = sampleWithRequiredData;
        const cargoEventCollection: ICargoEvent[] = [sampleWithPartialData];
        expectedResult = service.addCargoEventToCollectionIfMissing(cargoEventCollection, cargoEvent);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(cargoEvent);
      });

      it('should add only unique CargoEvent to an array', () => {
        const cargoEventArray: ICargoEvent[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const cargoEventCollection: ICargoEvent[] = [sampleWithRequiredData];
        expectedResult = service.addCargoEventToCollectionIfMissing(cargoEventCollection, ...cargoEventArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const cargoEvent: ICargoEvent = sampleWithRequiredData;
        const cargoEvent2: ICargoEvent = sampleWithPartialData;
        expectedResult = service.addCargoEventToCollectionIfMissing([], cargoEvent, cargoEvent2);
        expect(expectedResult).toEqual([cargoEvent, cargoEvent2]);
      });

      it('should accept null and undefined values', () => {
        const cargoEvent: ICargoEvent = sampleWithRequiredData;
        expectedResult = service.addCargoEventToCollectionIfMissing([], null, cargoEvent, undefined);
        expect(expectedResult).toEqual([cargoEvent]);
      });

      it('should return initial array if no CargoEvent is added', () => {
        const cargoEventCollection: ICargoEvent[] = [sampleWithRequiredData];
        expectedResult = service.addCargoEventToCollectionIfMissing(cargoEventCollection, undefined, null);
        expect(expectedResult).toEqual(cargoEventCollection);
      });
    });

    describe('compareCargoEvent', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareCargoEvent(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 25748 };
        const entity2 = null;

        const compareResult1 = service.compareCargoEvent(entity1, entity2);
        const compareResult2 = service.compareCargoEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 25748 };
        const entity2 = { id: 7830 };

        const compareResult1 = service.compareCargoEvent(entity1, entity2);
        const compareResult2 = service.compareCargoEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 25748 };
        const entity2 = { id: 25748 };

        const compareResult1 = service.compareCargoEvent(entity1, entity2);
        const compareResult2 = service.compareCargoEvent(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

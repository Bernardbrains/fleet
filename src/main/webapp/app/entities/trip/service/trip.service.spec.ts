import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ITrip } from '../trip.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../trip.test-samples';

import { RestTrip, TripService } from './trip.service';

const requireRestSample: RestTrip = {
  ...sampleWithRequiredData,
  plannedStartTime: sampleWithRequiredData.plannedStartTime?.toJSON(),
  plannedEndTime: sampleWithRequiredData.plannedEndTime?.toJSON(),
  actualStartTime: sampleWithRequiredData.actualStartTime?.toJSON(),
  actualEndTime: sampleWithRequiredData.actualEndTime?.toJSON(),
};

describe('Trip Service', () => {
  let service: TripService;
  let httpMock: HttpTestingController;
  let expectedResult: ITrip | ITrip[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(TripService);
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

    it('should create a Trip', () => {
      const trip = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(trip).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Trip', () => {
      const trip = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(trip).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Trip', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Trip', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Trip', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addTripToCollectionIfMissing', () => {
      it('should add a Trip to an empty array', () => {
        const trip: ITrip = sampleWithRequiredData;
        expectedResult = service.addTripToCollectionIfMissing([], trip);
        expect(expectedResult).toEqual([trip]);
      });

      it('should not add a Trip to an array that contains it', () => {
        const trip: ITrip = sampleWithRequiredData;
        const tripCollection: ITrip[] = [
          {
            ...trip,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addTripToCollectionIfMissing(tripCollection, trip);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Trip to an array that doesn't contain it", () => {
        const trip: ITrip = sampleWithRequiredData;
        const tripCollection: ITrip[] = [sampleWithPartialData];
        expectedResult = service.addTripToCollectionIfMissing(tripCollection, trip);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(trip);
      });

      it('should add only unique Trip to an array', () => {
        const tripArray: ITrip[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const tripCollection: ITrip[] = [sampleWithRequiredData];
        expectedResult = service.addTripToCollectionIfMissing(tripCollection, ...tripArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const trip: ITrip = sampleWithRequiredData;
        const trip2: ITrip = sampleWithPartialData;
        expectedResult = service.addTripToCollectionIfMissing([], trip, trip2);
        expect(expectedResult).toEqual([trip, trip2]);
      });

      it('should accept null and undefined values', () => {
        const trip: ITrip = sampleWithRequiredData;
        expectedResult = service.addTripToCollectionIfMissing([], null, trip, undefined);
        expect(expectedResult).toEqual([trip]);
      });

      it('should return initial array if no Trip is added', () => {
        const tripCollection: ITrip[] = [sampleWithRequiredData];
        expectedResult = service.addTripToCollectionIfMissing(tripCollection, undefined, null);
        expect(expectedResult).toEqual(tripCollection);
      });
    });

    describe('compareTrip', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareTrip(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 31477 };
        const entity2 = null;

        const compareResult1 = service.compareTrip(entity1, entity2);
        const compareResult2 = service.compareTrip(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 31477 };
        const entity2 = { id: 3008 };

        const compareResult1 = service.compareTrip(entity1, entity2);
        const compareResult2 = service.compareTrip(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 31477 };
        const entity2 = { id: 31477 };

        const compareResult1 = service.compareTrip(entity1, entity2);
        const compareResult2 = service.compareTrip(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

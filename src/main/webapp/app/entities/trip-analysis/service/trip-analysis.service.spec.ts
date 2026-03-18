import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ITripAnalysis } from '../trip-analysis.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../trip-analysis.test-samples';

import { TripAnalysisService } from './trip-analysis.service';

const requireRestSample: ITripAnalysis = {
  ...sampleWithRequiredData,
};

describe('TripAnalysis Service', () => {
  let service: TripAnalysisService;
  let httpMock: HttpTestingController;
  let expectedResult: ITripAnalysis | ITripAnalysis[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(TripAnalysisService);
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

    it('should create a TripAnalysis', () => {
      const tripAnalysis = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(tripAnalysis).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a TripAnalysis', () => {
      const tripAnalysis = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(tripAnalysis).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a TripAnalysis', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of TripAnalysis', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a TripAnalysis', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addTripAnalysisToCollectionIfMissing', () => {
      it('should add a TripAnalysis to an empty array', () => {
        const tripAnalysis: ITripAnalysis = sampleWithRequiredData;
        expectedResult = service.addTripAnalysisToCollectionIfMissing([], tripAnalysis);
        expect(expectedResult).toEqual([tripAnalysis]);
      });

      it('should not add a TripAnalysis to an array that contains it', () => {
        const tripAnalysis: ITripAnalysis = sampleWithRequiredData;
        const tripAnalysisCollection: ITripAnalysis[] = [
          {
            ...tripAnalysis,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addTripAnalysisToCollectionIfMissing(tripAnalysisCollection, tripAnalysis);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a TripAnalysis to an array that doesn't contain it", () => {
        const tripAnalysis: ITripAnalysis = sampleWithRequiredData;
        const tripAnalysisCollection: ITripAnalysis[] = [sampleWithPartialData];
        expectedResult = service.addTripAnalysisToCollectionIfMissing(tripAnalysisCollection, tripAnalysis);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(tripAnalysis);
      });

      it('should add only unique TripAnalysis to an array', () => {
        const tripAnalysisArray: ITripAnalysis[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const tripAnalysisCollection: ITripAnalysis[] = [sampleWithRequiredData];
        expectedResult = service.addTripAnalysisToCollectionIfMissing(tripAnalysisCollection, ...tripAnalysisArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const tripAnalysis: ITripAnalysis = sampleWithRequiredData;
        const tripAnalysis2: ITripAnalysis = sampleWithPartialData;
        expectedResult = service.addTripAnalysisToCollectionIfMissing([], tripAnalysis, tripAnalysis2);
        expect(expectedResult).toEqual([tripAnalysis, tripAnalysis2]);
      });

      it('should accept null and undefined values', () => {
        const tripAnalysis: ITripAnalysis = sampleWithRequiredData;
        expectedResult = service.addTripAnalysisToCollectionIfMissing([], null, tripAnalysis, undefined);
        expect(expectedResult).toEqual([tripAnalysis]);
      });

      it('should return initial array if no TripAnalysis is added', () => {
        const tripAnalysisCollection: ITripAnalysis[] = [sampleWithRequiredData];
        expectedResult = service.addTripAnalysisToCollectionIfMissing(tripAnalysisCollection, undefined, null);
        expect(expectedResult).toEqual(tripAnalysisCollection);
      });
    });

    describe('compareTripAnalysis', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareTripAnalysis(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 13946 };
        const entity2 = null;

        const compareResult1 = service.compareTripAnalysis(entity1, entity2);
        const compareResult2 = service.compareTripAnalysis(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 13946 };
        const entity2 = { id: 29509 };

        const compareResult1 = service.compareTripAnalysis(entity1, entity2);
        const compareResult2 = service.compareTripAnalysis(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 13946 };
        const entity2 = { id: 13946 };

        const compareResult1 = service.compareTripAnalysis(entity1, entity2);
        const compareResult2 = service.compareTripAnalysis(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

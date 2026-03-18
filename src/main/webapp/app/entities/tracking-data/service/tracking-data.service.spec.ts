import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ITrackingData } from '../tracking-data.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../tracking-data.test-samples';

import { RestTrackingData, TrackingDataService } from './tracking-data.service';

const requireRestSample: RestTrackingData = {
  ...sampleWithRequiredData,
  timestamp: sampleWithRequiredData.timestamp?.toJSON(),
};

describe('TrackingData Service', () => {
  let service: TrackingDataService;
  let httpMock: HttpTestingController;
  let expectedResult: ITrackingData | ITrackingData[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(TrackingDataService);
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

    it('should create a TrackingData', () => {
      const trackingData = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(trackingData).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a TrackingData', () => {
      const trackingData = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(trackingData).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a TrackingData', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of TrackingData', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a TrackingData', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addTrackingDataToCollectionIfMissing', () => {
      it('should add a TrackingData to an empty array', () => {
        const trackingData: ITrackingData = sampleWithRequiredData;
        expectedResult = service.addTrackingDataToCollectionIfMissing([], trackingData);
        expect(expectedResult).toEqual([trackingData]);
      });

      it('should not add a TrackingData to an array that contains it', () => {
        const trackingData: ITrackingData = sampleWithRequiredData;
        const trackingDataCollection: ITrackingData[] = [
          {
            ...trackingData,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addTrackingDataToCollectionIfMissing(trackingDataCollection, trackingData);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a TrackingData to an array that doesn't contain it", () => {
        const trackingData: ITrackingData = sampleWithRequiredData;
        const trackingDataCollection: ITrackingData[] = [sampleWithPartialData];
        expectedResult = service.addTrackingDataToCollectionIfMissing(trackingDataCollection, trackingData);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(trackingData);
      });

      it('should add only unique TrackingData to an array', () => {
        const trackingDataArray: ITrackingData[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const trackingDataCollection: ITrackingData[] = [sampleWithRequiredData];
        expectedResult = service.addTrackingDataToCollectionIfMissing(trackingDataCollection, ...trackingDataArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const trackingData: ITrackingData = sampleWithRequiredData;
        const trackingData2: ITrackingData = sampleWithPartialData;
        expectedResult = service.addTrackingDataToCollectionIfMissing([], trackingData, trackingData2);
        expect(expectedResult).toEqual([trackingData, trackingData2]);
      });

      it('should accept null and undefined values', () => {
        const trackingData: ITrackingData = sampleWithRequiredData;
        expectedResult = service.addTrackingDataToCollectionIfMissing([], null, trackingData, undefined);
        expect(expectedResult).toEqual([trackingData]);
      });

      it('should return initial array if no TrackingData is added', () => {
        const trackingDataCollection: ITrackingData[] = [sampleWithRequiredData];
        expectedResult = service.addTrackingDataToCollectionIfMissing(trackingDataCollection, undefined, null);
        expect(expectedResult).toEqual(trackingDataCollection);
      });
    });

    describe('compareTrackingData', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareTrackingData(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 6669 };
        const entity2 = null;

        const compareResult1 = service.compareTrackingData(entity1, entity2);
        const compareResult2 = service.compareTrackingData(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 6669 };
        const entity2 = { id: 6860 };

        const compareResult1 = service.compareTrackingData(entity1, entity2);
        const compareResult2 = service.compareTrackingData(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 6669 };
        const entity2 = { id: 6669 };

        const compareResult1 = service.compareTrackingData(entity1, entity2);
        const compareResult2 = service.compareTrackingData(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

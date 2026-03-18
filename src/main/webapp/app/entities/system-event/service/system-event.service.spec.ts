import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ISystemEvent } from '../system-event.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../system-event.test-samples';

import { RestSystemEvent, SystemEventService } from './system-event.service';

const requireRestSample: RestSystemEvent = {
  ...sampleWithRequiredData,
  timestamp: sampleWithRequiredData.timestamp?.toJSON(),
};

describe('SystemEvent Service', () => {
  let service: SystemEventService;
  let httpMock: HttpTestingController;
  let expectedResult: ISystemEvent | ISystemEvent[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(SystemEventService);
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

    it('should create a SystemEvent', () => {
      const systemEvent = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(systemEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a SystemEvent', () => {
      const systemEvent = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(systemEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a SystemEvent', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of SystemEvent', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a SystemEvent', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addSystemEventToCollectionIfMissing', () => {
      it('should add a SystemEvent to an empty array', () => {
        const systemEvent: ISystemEvent = sampleWithRequiredData;
        expectedResult = service.addSystemEventToCollectionIfMissing([], systemEvent);
        expect(expectedResult).toEqual([systemEvent]);
      });

      it('should not add a SystemEvent to an array that contains it', () => {
        const systemEvent: ISystemEvent = sampleWithRequiredData;
        const systemEventCollection: ISystemEvent[] = [
          {
            ...systemEvent,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addSystemEventToCollectionIfMissing(systemEventCollection, systemEvent);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a SystemEvent to an array that doesn't contain it", () => {
        const systemEvent: ISystemEvent = sampleWithRequiredData;
        const systemEventCollection: ISystemEvent[] = [sampleWithPartialData];
        expectedResult = service.addSystemEventToCollectionIfMissing(systemEventCollection, systemEvent);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(systemEvent);
      });

      it('should add only unique SystemEvent to an array', () => {
        const systemEventArray: ISystemEvent[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const systemEventCollection: ISystemEvent[] = [sampleWithRequiredData];
        expectedResult = service.addSystemEventToCollectionIfMissing(systemEventCollection, ...systemEventArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const systemEvent: ISystemEvent = sampleWithRequiredData;
        const systemEvent2: ISystemEvent = sampleWithPartialData;
        expectedResult = service.addSystemEventToCollectionIfMissing([], systemEvent, systemEvent2);
        expect(expectedResult).toEqual([systemEvent, systemEvent2]);
      });

      it('should accept null and undefined values', () => {
        const systemEvent: ISystemEvent = sampleWithRequiredData;
        expectedResult = service.addSystemEventToCollectionIfMissing([], null, systemEvent, undefined);
        expect(expectedResult).toEqual([systemEvent]);
      });

      it('should return initial array if no SystemEvent is added', () => {
        const systemEventCollection: ISystemEvent[] = [sampleWithRequiredData];
        expectedResult = service.addSystemEventToCollectionIfMissing(systemEventCollection, undefined, null);
        expect(expectedResult).toEqual(systemEventCollection);
      });
    });

    describe('compareSystemEvent', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareSystemEvent(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 22954 };
        const entity2 = null;

        const compareResult1 = service.compareSystemEvent(entity1, entity2);
        const compareResult2 = service.compareSystemEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 22954 };
        const entity2 = { id: 30830 };

        const compareResult1 = service.compareSystemEvent(entity1, entity2);
        const compareResult2 = service.compareSystemEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 22954 };
        const entity2 = { id: 22954 };

        const compareResult1 = service.compareSystemEvent(entity1, entity2);
        const compareResult2 = service.compareSystemEvent(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

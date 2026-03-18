import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { IDoorEvent } from '../door-event.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../door-event.test-samples';

import { DoorEventService, RestDoorEvent } from './door-event.service';

const requireRestSample: RestDoorEvent = {
  ...sampleWithRequiredData,
  timestamp: sampleWithRequiredData.timestamp?.toJSON(),
};

describe('DoorEvent Service', () => {
  let service: DoorEventService;
  let httpMock: HttpTestingController;
  let expectedResult: IDoorEvent | IDoorEvent[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(DoorEventService);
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

    it('should create a DoorEvent', () => {
      const doorEvent = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(doorEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a DoorEvent', () => {
      const doorEvent = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(doorEvent).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a DoorEvent', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of DoorEvent', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a DoorEvent', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addDoorEventToCollectionIfMissing', () => {
      it('should add a DoorEvent to an empty array', () => {
        const doorEvent: IDoorEvent = sampleWithRequiredData;
        expectedResult = service.addDoorEventToCollectionIfMissing([], doorEvent);
        expect(expectedResult).toEqual([doorEvent]);
      });

      it('should not add a DoorEvent to an array that contains it', () => {
        const doorEvent: IDoorEvent = sampleWithRequiredData;
        const doorEventCollection: IDoorEvent[] = [
          {
            ...doorEvent,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addDoorEventToCollectionIfMissing(doorEventCollection, doorEvent);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a DoorEvent to an array that doesn't contain it", () => {
        const doorEvent: IDoorEvent = sampleWithRequiredData;
        const doorEventCollection: IDoorEvent[] = [sampleWithPartialData];
        expectedResult = service.addDoorEventToCollectionIfMissing(doorEventCollection, doorEvent);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(doorEvent);
      });

      it('should add only unique DoorEvent to an array', () => {
        const doorEventArray: IDoorEvent[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const doorEventCollection: IDoorEvent[] = [sampleWithRequiredData];
        expectedResult = service.addDoorEventToCollectionIfMissing(doorEventCollection, ...doorEventArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const doorEvent: IDoorEvent = sampleWithRequiredData;
        const doorEvent2: IDoorEvent = sampleWithPartialData;
        expectedResult = service.addDoorEventToCollectionIfMissing([], doorEvent, doorEvent2);
        expect(expectedResult).toEqual([doorEvent, doorEvent2]);
      });

      it('should accept null and undefined values', () => {
        const doorEvent: IDoorEvent = sampleWithRequiredData;
        expectedResult = service.addDoorEventToCollectionIfMissing([], null, doorEvent, undefined);
        expect(expectedResult).toEqual([doorEvent]);
      });

      it('should return initial array if no DoorEvent is added', () => {
        const doorEventCollection: IDoorEvent[] = [sampleWithRequiredData];
        expectedResult = service.addDoorEventToCollectionIfMissing(doorEventCollection, undefined, null);
        expect(expectedResult).toEqual(doorEventCollection);
      });
    });

    describe('compareDoorEvent', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareDoorEvent(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 25740 };
        const entity2 = null;

        const compareResult1 = service.compareDoorEvent(entity1, entity2);
        const compareResult2 = service.compareDoorEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 25740 };
        const entity2 = { id: 22272 };

        const compareResult1 = service.compareDoorEvent(entity1, entity2);
        const compareResult2 = service.compareDoorEvent(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 25740 };
        const entity2 = { id: 25740 };

        const compareResult1 = service.compareDoorEvent(entity1, entity2);
        const compareResult2 = service.compareDoorEvent(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

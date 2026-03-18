import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { IRoutePoint } from '../route-point.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../route-point.test-samples';

import { RestRoutePoint, RoutePointService } from './route-point.service';

const requireRestSample: RestRoutePoint = {
  ...sampleWithRequiredData,
  expectedArrivalTime: sampleWithRequiredData.expectedArrivalTime?.toJSON(),
};

describe('RoutePoint Service', () => {
  let service: RoutePointService;
  let httpMock: HttpTestingController;
  let expectedResult: IRoutePoint | IRoutePoint[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(RoutePointService);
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

    it('should create a RoutePoint', () => {
      const routePoint = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(routePoint).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a RoutePoint', () => {
      const routePoint = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(routePoint).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a RoutePoint', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of RoutePoint', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a RoutePoint', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addRoutePointToCollectionIfMissing', () => {
      it('should add a RoutePoint to an empty array', () => {
        const routePoint: IRoutePoint = sampleWithRequiredData;
        expectedResult = service.addRoutePointToCollectionIfMissing([], routePoint);
        expect(expectedResult).toEqual([routePoint]);
      });

      it('should not add a RoutePoint to an array that contains it', () => {
        const routePoint: IRoutePoint = sampleWithRequiredData;
        const routePointCollection: IRoutePoint[] = [
          {
            ...routePoint,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addRoutePointToCollectionIfMissing(routePointCollection, routePoint);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a RoutePoint to an array that doesn't contain it", () => {
        const routePoint: IRoutePoint = sampleWithRequiredData;
        const routePointCollection: IRoutePoint[] = [sampleWithPartialData];
        expectedResult = service.addRoutePointToCollectionIfMissing(routePointCollection, routePoint);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(routePoint);
      });

      it('should add only unique RoutePoint to an array', () => {
        const routePointArray: IRoutePoint[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const routePointCollection: IRoutePoint[] = [sampleWithRequiredData];
        expectedResult = service.addRoutePointToCollectionIfMissing(routePointCollection, ...routePointArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const routePoint: IRoutePoint = sampleWithRequiredData;
        const routePoint2: IRoutePoint = sampleWithPartialData;
        expectedResult = service.addRoutePointToCollectionIfMissing([], routePoint, routePoint2);
        expect(expectedResult).toEqual([routePoint, routePoint2]);
      });

      it('should accept null and undefined values', () => {
        const routePoint: IRoutePoint = sampleWithRequiredData;
        expectedResult = service.addRoutePointToCollectionIfMissing([], null, routePoint, undefined);
        expect(expectedResult).toEqual([routePoint]);
      });

      it('should return initial array if no RoutePoint is added', () => {
        const routePointCollection: IRoutePoint[] = [sampleWithRequiredData];
        expectedResult = service.addRoutePointToCollectionIfMissing(routePointCollection, undefined, null);
        expect(expectedResult).toEqual(routePointCollection);
      });
    });

    describe('compareRoutePoint', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareRoutePoint(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 7464 };
        const entity2 = null;

        const compareResult1 = service.compareRoutePoint(entity1, entity2);
        const compareResult2 = service.compareRoutePoint(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 7464 };
        const entity2 = { id: 29514 };

        const compareResult1 = service.compareRoutePoint(entity1, entity2);
        const compareResult2 = service.compareRoutePoint(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 7464 };
        const entity2 = { id: 7464 };

        const compareResult1 = service.compareRoutePoint(entity1, entity2);
        const compareResult2 = service.compareRoutePoint(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

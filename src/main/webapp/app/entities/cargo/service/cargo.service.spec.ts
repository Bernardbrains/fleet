import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ICargo } from '../cargo.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../cargo.test-samples';

import { CargoService } from './cargo.service';

const requireRestSample: ICargo = {
  ...sampleWithRequiredData,
};

describe('Cargo Service', () => {
  let service: CargoService;
  let httpMock: HttpTestingController;
  let expectedResult: ICargo | ICargo[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(CargoService);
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

    it('should create a Cargo', () => {
      const cargo = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(cargo).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Cargo', () => {
      const cargo = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(cargo).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Cargo', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Cargo', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Cargo', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addCargoToCollectionIfMissing', () => {
      it('should add a Cargo to an empty array', () => {
        const cargo: ICargo = sampleWithRequiredData;
        expectedResult = service.addCargoToCollectionIfMissing([], cargo);
        expect(expectedResult).toEqual([cargo]);
      });

      it('should not add a Cargo to an array that contains it', () => {
        const cargo: ICargo = sampleWithRequiredData;
        const cargoCollection: ICargo[] = [
          {
            ...cargo,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addCargoToCollectionIfMissing(cargoCollection, cargo);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Cargo to an array that doesn't contain it", () => {
        const cargo: ICargo = sampleWithRequiredData;
        const cargoCollection: ICargo[] = [sampleWithPartialData];
        expectedResult = service.addCargoToCollectionIfMissing(cargoCollection, cargo);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(cargo);
      });

      it('should add only unique Cargo to an array', () => {
        const cargoArray: ICargo[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const cargoCollection: ICargo[] = [sampleWithRequiredData];
        expectedResult = service.addCargoToCollectionIfMissing(cargoCollection, ...cargoArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const cargo: ICargo = sampleWithRequiredData;
        const cargo2: ICargo = sampleWithPartialData;
        expectedResult = service.addCargoToCollectionIfMissing([], cargo, cargo2);
        expect(expectedResult).toEqual([cargo, cargo2]);
      });

      it('should accept null and undefined values', () => {
        const cargo: ICargo = sampleWithRequiredData;
        expectedResult = service.addCargoToCollectionIfMissing([], null, cargo, undefined);
        expect(expectedResult).toEqual([cargo]);
      });

      it('should return initial array if no Cargo is added', () => {
        const cargoCollection: ICargo[] = [sampleWithRequiredData];
        expectedResult = service.addCargoToCollectionIfMissing(cargoCollection, undefined, null);
        expect(expectedResult).toEqual(cargoCollection);
      });
    });

    describe('compareCargo', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareCargo(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 14560 };
        const entity2 = null;

        const compareResult1 = service.compareCargo(entity1, entity2);
        const compareResult2 = service.compareCargo(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 14560 };
        const entity2 = { id: 6864 };

        const compareResult1 = service.compareCargo(entity1, entity2);
        const compareResult2 = service.compareCargo(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 14560 };
        const entity2 = { id: 14560 };

        const compareResult1 = service.compareCargo(entity1, entity2);
        const compareResult2 = service.compareCargo(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

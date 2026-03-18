package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class DriverTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static Driver getDriverSample1() {
        return new Driver().id(1L).name("name1").licenseNumber("licenseNumber1").phone("phone1");
    }

    public static Driver getDriverSample2() {
        return new Driver().id(2L).name("name2").licenseNumber("licenseNumber2").phone("phone2");
    }

    public static Driver getDriverRandomSampleGenerator() {
        return new Driver()
            .id(longCount.incrementAndGet())
            .name(UUID.randomUUID().toString())
            .licenseNumber(UUID.randomUUID().toString())
            .phone(UUID.randomUUID().toString());
    }
}

package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class FuelLogTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static FuelLog getFuelLogSample1() {
        return new FuelLog().id(1L).location("location1");
    }

    public static FuelLog getFuelLogSample2() {
        return new FuelLog().id(2L).location("location2");
    }

    public static FuelLog getFuelLogRandomSampleGenerator() {
        return new FuelLog().id(longCount.incrementAndGet()).location(UUID.randomUUID().toString());
    }
}

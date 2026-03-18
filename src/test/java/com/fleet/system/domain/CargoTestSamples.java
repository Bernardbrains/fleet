package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class CargoTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static Cargo getCargoSample1() {
        return new Cargo().id(1L).description("description1").status("status1");
    }

    public static Cargo getCargoSample2() {
        return new Cargo().id(2L).description("description2").status("status2");
    }

    public static Cargo getCargoRandomSampleGenerator() {
        return new Cargo().id(longCount.incrementAndGet()).description(UUID.randomUUID().toString()).status(UUID.randomUUID().toString());
    }
}

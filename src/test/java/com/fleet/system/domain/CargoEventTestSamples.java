package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class CargoEventTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static CargoEvent getCargoEventSample1() {
        return new CargoEvent().id(1L).type("type1").location("location1");
    }

    public static CargoEvent getCargoEventSample2() {
        return new CargoEvent().id(2L).type("type2").location("location2");
    }

    public static CargoEvent getCargoEventRandomSampleGenerator() {
        return new CargoEvent().id(longCount.incrementAndGet()).type(UUID.randomUUID().toString()).location(UUID.randomUUID().toString());
    }
}

package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class SensorTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static Sensor getSensorSample1() {
        return new Sensor().id(1L).name("name1").serialNumber("serialNumber1").status("status1");
    }

    public static Sensor getSensorSample2() {
        return new Sensor().id(2L).name("name2").serialNumber("serialNumber2").status("status2");
    }

    public static Sensor getSensorRandomSampleGenerator() {
        return new Sensor()
            .id(longCount.incrementAndGet())
            .name(UUID.randomUUID().toString())
            .serialNumber(UUID.randomUUID().toString())
            .status(UUID.randomUUID().toString());
    }
}

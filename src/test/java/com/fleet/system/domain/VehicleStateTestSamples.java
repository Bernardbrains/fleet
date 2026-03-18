package com.fleet.system.domain;

import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;

public class VehicleStateTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static VehicleState getVehicleStateSample1() {
        return new VehicleState().id(1L);
    }

    public static VehicleState getVehicleStateSample2() {
        return new VehicleState().id(2L);
    }

    public static VehicleState getVehicleStateRandomSampleGenerator() {
        return new VehicleState().id(longCount.incrementAndGet());
    }
}

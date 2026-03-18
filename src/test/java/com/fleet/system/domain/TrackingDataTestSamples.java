package com.fleet.system.domain;

import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;

public class TrackingDataTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static TrackingData getTrackingDataSample1() {
        return new TrackingData().id(1L);
    }

    public static TrackingData getTrackingDataSample2() {
        return new TrackingData().id(2L);
    }

    public static TrackingData getTrackingDataRandomSampleGenerator() {
        return new TrackingData().id(longCount.incrementAndGet());
    }
}

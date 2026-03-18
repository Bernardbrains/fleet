package com.fleet.system.domain;

import java.util.Random;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class RoutePointTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));
    private static final AtomicInteger intCount = new AtomicInteger(random.nextInt() + (2 * Short.MAX_VALUE));

    public static RoutePoint getRoutePointSample1() {
        return new RoutePoint().id(1L).sequence(1);
    }

    public static RoutePoint getRoutePointSample2() {
        return new RoutePoint().id(2L).sequence(2);
    }

    public static RoutePoint getRoutePointRandomSampleGenerator() {
        return new RoutePoint().id(longCount.incrementAndGet()).sequence(intCount.incrementAndGet());
    }
}

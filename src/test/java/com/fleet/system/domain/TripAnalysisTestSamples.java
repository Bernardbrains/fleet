package com.fleet.system.domain;

import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;

public class TripAnalysisTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static TripAnalysis getTripAnalysisSample1() {
        return new TripAnalysis().id(1L);
    }

    public static TripAnalysis getTripAnalysisSample2() {
        return new TripAnalysis().id(2L);
    }

    public static TripAnalysis getTripAnalysisRandomSampleGenerator() {
        return new TripAnalysis().id(longCount.incrementAndGet());
    }
}

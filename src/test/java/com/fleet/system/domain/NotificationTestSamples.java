package com.fleet.system.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class NotificationTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2L * Integer.MAX_VALUE));

    public static Notification getNotificationSample1() {
        return new Notification().id(1L).channel("channel1").recipient("recipient1").status("status1");
    }

    public static Notification getNotificationSample2() {
        return new Notification().id(2L).channel("channel2").recipient("recipient2").status("status2");
    }

    public static Notification getNotificationRandomSampleGenerator() {
        return new Notification()
            .id(longCount.incrementAndGet())
            .channel(UUID.randomUUID().toString())
            .recipient(UUID.randomUUID().toString())
            .status(UUID.randomUUID().toString());
    }
}

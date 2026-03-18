package com.fleet.system;

import com.fleet.system.config.AsyncSyncConfiguration;
import com.fleet.system.config.DatabaseTestcontainer;
import com.fleet.system.config.JacksonConfiguration;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.context.ImportTestcontainers;

/**
 * Base composite annotation for integration tests.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(
    classes = {
        FleetSystemApp.class,
        JacksonConfiguration.class,
        AsyncSyncConfiguration.class,
        com.fleet.system.config.JacksonHibernateConfiguration.class,
    }
)
@ImportTestcontainers(DatabaseTestcontainer.class)
public @interface IntegrationTest {}

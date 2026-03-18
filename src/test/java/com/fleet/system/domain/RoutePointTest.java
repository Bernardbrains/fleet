package com.fleet.system.domain;

import static com.fleet.system.domain.RoutePointTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.fleet.system.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class RoutePointTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(RoutePoint.class);
        RoutePoint routePoint1 = getRoutePointSample1();
        RoutePoint routePoint2 = new RoutePoint();
        assertThat(routePoint1).isNotEqualTo(routePoint2);

        routePoint2.setId(routePoint1.getId());
        assertThat(routePoint1).isEqualTo(routePoint2);

        routePoint2 = getRoutePointSample2();
        assertThat(routePoint1).isNotEqualTo(routePoint2);
    }
}

package com.learnmatrix.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class UtcTimeConfigTest {

    private final ObjectMapper mapper = buildMapper();

    private static ObjectMapper buildMapper() {
        Jackson2ObjectMapperBuilder builder = Jackson2ObjectMapperBuilder.json();
        new UtcTimeConfig().utcLocalDateTimes().customize(builder);
        return builder.build();
    }

    @Test
    void localDateTimeIsSentAsUtcWithZ() throws Exception {
        LocalDateTime t = LocalDateTime.of(2026, 11, 29, 13, 5, 0, 700_123_000);
        assertEquals("\"2026-11-29T13:05:00.700Z\"", mapper.writeValueAsString(t));
        // whole seconds keep their seconds and millis, unlike LocalDateTime.toString()
        assertEquals("{\"at\":\"2026-11-29T13:05:00.000Z\"}", mapper.writeValueAsString(Map.of("at", LocalDateTime.of(2026, 11, 29, 13, 5))));
    }

    @Test
    void browsersReadItAsTheSameMoment() throws Exception {
        String json = mapper.writeValueAsString(LocalDateTime.of(2026, 11, 29, 13, 5));
        assertEquals(Instant.parse("2026-11-29T13:05:00Z"), Instant.parse(json.replace("\"", "")));
    }

    @Test
    void readingDatesBackStillWorks() throws Exception {
        assertEquals(LocalDateTime.of(2026, 11, 29, 13, 5),
                mapper.readValue("\"2026-11-29T13:05:00\"", LocalDateTime.class));
    }
}

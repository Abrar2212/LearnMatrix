package com.learnmatrix.config;

import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateTimeSerializer;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Times are stored as UTC (the JVM runs in UTC, see LearnMatrixApplication) but LocalDateTime carries no zone,
 * so without a marker browsers read "2026-11-29T13:00:00" as their own local time and show it hours off.
 * Every LocalDateTime in JSON (REST and WebSocket) is sent with a trailing Z instead.
 */
@Configuration
public class UtcTimeConfig {

    static final DateTimeFormatter UTC_ISO = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");

    @Bean
    Jackson2ObjectMapperBuilderCustomizer utcLocalDateTimes() {
        return builder -> builder.serializerByType(LocalDateTime.class, new LocalDateTimeSerializer(UTC_ISO));
    }
}

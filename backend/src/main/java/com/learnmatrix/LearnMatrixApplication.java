package com.learnmatrix;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.nio.file.Path;
import java.util.TimeZone;

@SpringBootApplication
public class LearnMatrixApplication {

    public static void main(String[] args) {
        // IDEs such as VS Code may start the app from another folder, so tell application.yml
        // where backend/ is (two levels above target/classes) to find backend/.env from anywhere.
        try {
            Path classes = Path.of(LearnMatrixApplication.class.getProtectionDomain().getCodeSource().getLocation().toURI());
            System.setProperty("learnmatrix.backend-dir", classes.getParent().getParent().toString());
        } catch (Exception packagedJar) {
            // Inside a packaged jar there is no backend/ folder: settings come from real environment variables
        }
        // Every stored LocalDateTime means UTC (UtcTimeConfig sends it with a Z), wherever the server runs
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
        SpringApplication.run(LearnMatrixApplication.class, args);
    }
}

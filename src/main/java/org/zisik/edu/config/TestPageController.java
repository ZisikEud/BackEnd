package org.zisik.edu.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class TestPageController {

    @GetMapping("/api-test")
    public String apiTestPage() {
        return "apiTest";
    }
}

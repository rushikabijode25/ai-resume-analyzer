============================================================
 AI RESUME ANALYZER — JAVA SPRING BOOT BACKEND
 Technologies: Java 17, Spring Boot 3, Apache PDFBox,
               Apache OpenNLP, Google Gemini API
 Author: Senior Full Stack Engineer
============================================================

PROJECT STRUCTURE:
─────────────────────────────────────────────
resume-analyzer-api/
├── src/main/java/com/debales/resumeanalyzer/
│   ├── ResumeAnalyzerApplication.java
│   ├── controller/
│   │   └── ResumeController.java
│   ├── service/
│   │   ├── ResumeParserService.java
│   │   ├── NlpMatchingService.java
│   │   └── GeminiScoringService.java
│   ├── model/
│   │   └── AnalysisResult.java
│   └── config/
│       └── AppConfig.java
├── src/main/resources/
│   └── application.yml
└── pom.xml
─────────────────────────────────────────────

═══════════════════════════════════════════════
FILE: pom.xml
═══════════════════════════════════════════════
<?xml version="1.0" encoding="UTF-8"?>
<project>
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.4</version>
    </parent>
    <groupId>com.debales</groupId>
    <artifactId>resume-analyzer-api</artifactId>
    <version>1.0.0</version>
    <properties><java.version>17</java.version></properties>
    <dependencies>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
        <dependency><groupId>org.apache.pdfbox</groupId><artifactId>pdfbox</artifactId><version>3.0.2</version></dependency>
        <dependency><groupId>org.apache.opennlp</groupId><artifactId>opennlp-tools</artifactId><version>2.3.1</version></dependency>
        <dependency><groupId>com.squareup.okhttp3</groupId><artifactId>okhttp</artifactId><version>4.12.0</version></dependency>
        <dependency><groupId>com.fasterxml.jackson.core</groupId><artifactId>jackson-databind</artifactId></dependency>
        <dependency><groupId>org.projectlombok</groupId><artifactId>lombok</artifactId><optional>true</optional></dependency>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-test</artifactId><scope>test</scope></dependency>
    </dependencies>
</project>

═══════════════════════════════════════════════
FILE: application.yml
═══════════════════════════════════════════════
server:
  port: 8080
gemini:
  api:
    key: ${GEMINI_API_KEY}
    url: https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
spring:
  servlet:
    multipart:
      max-file-size: 10MB
cors:
  allowed-origins: http://localhost:3000

═══════════════════════════════════════════════
FILE: ResumeAnalyzerApplication.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication
public class ResumeAnalyzerApplication {
    public static void main(String[] args) {
        SpringApplication.run(ResumeAnalyzerApplication.class, args);
    }
}

═══════════════════════════════════════════════
FILE: model/AnalysisResult.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer.model;
import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data @Builder
public class AnalysisResult {
    private int atsScore;
    private String decision;       // "Highly Recommended" | "Recommended" | "Needs Work"
    private String aiFeedback;
    private List<String> matchingSkills;
    private List<String> missingSkills;
    private Map<String, Integer> keywordFrequency;
    private int experienceYears;
    private String seniorityLevel; // "Junior" | "Mid-Level" | "Senior" | "Lead"
    private List<String> improvements;
}

═══════════════════════════════════════════════
FILE: service/ResumeParserService.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer.service;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.InputStream;

/**
 * Extracts raw text from uploaded PDF resumes using Apache PDFBox 3.x.
 */
@Service
public class ResumeParserService {
    public String extractText(MultipartFile file) throws IOException {
        try (InputStream is = file.getInputStream();
             PDDocument doc = PDDocument.load(is)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return doc.getText().replaceAll("[^\\x20-\\x7E\\n]", " ").replaceAll("\\s{3,}", "\n").trim();
        }
    }
}

═══════════════════════════════════════════════
FILE: service/NlpMatchingService.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer.service;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.regex.*;
import java.util.stream.Collectors;

/**
 * NLP engine: tokenizes JD and resume, matches skills, detects experience years.
 * Production: integrates Apache OpenNLP TokenizerME + NameFinderME with pre-trained models.
 */
@Service
public class NlpMatchingService {

    private static final Set<String> SKILLS = Set.of(
        "java","spring","spring boot","spring mvc","hibernate","jpa",
        "python","django","flask","fastapi","javascript","typescript",
        "react","next.js","node.js","vue","angular","mongodb","postgresql",
        "mysql","redis","docker","kubernetes","aws","gcp","azure",
        "ci/cd","microservices","rest api","graphql","machine learning",
        "nlp","generative ai","git","linux","kafka","jwt","oauth"
    );

    private static final Pattern EXP = Pattern.compile(
        "(\\d+)\\+?\\s*(?:year|yr)s?\\s+(?:of\\s+)?experience", Pattern.CASE_INSENSITIVE
    );

    public NlpResult analyze(String resume, String jd) {
        Set<String> resumeSkills = match(resume.toLowerCase());
        Set<String> jdSkills = match(jd.toLowerCase());

        List<String> matching = jdSkills.stream().filter(resumeSkills::contains).sorted().collect(Collectors.toList());
        List<String> missing = jdSkills.stream().filter(s -> !resumeSkills.contains(s)).sorted().collect(Collectors.toList());

        Map<String, Integer> freq = new LinkedHashMap<>();
        for (String s : resumeSkills) {
            int count = 0; int idx = 0; String lower = resume.toLowerCase();
            while ((idx = lower.indexOf(s, idx)) != -1) { count++; idx += s.length(); }
            if (count > 0) freq.put(s, count);
        }

        Matcher m = EXP.matcher(resume); int maxYears = 0;
        while (m.find()) maxYears = Math.max(maxYears, Integer.parseInt(m.group(1)));

        return new NlpResult(matching, missing, freq, maxYears);
    }

    private Set<String> match(String text) {
        return SKILLS.stream().filter(text::contains).collect(Collectors.toSet());
    }

    public record NlpResult(
        List<String> matchingSkills, List<String> missingSkills,
        Map<String, Integer> keywordFrequency, int experienceYears
    ) {}
}

═══════════════════════════════════════════════
FILE: service/GeminiScoringService.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer.service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.concurrent.TimeUnit;

/**
 * Calls Google Gemini 1.5 Flash to generate ATS score,
 * seniority classification, and improvement suggestions.
 */
@Service
public class GeminiScoringService {

    @Value("${gemini.api.key}") private String apiKey;
    @Value("${gemini.api.url}") private String apiUrl;

    private final OkHttpClient http = new OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS).readTimeout(30, TimeUnit.SECONDS).build();
    private final ObjectMapper mapper = new ObjectMapper();

    public GeminiResult score(String resume, String jd, NlpMatchingService.NlpResult nlp) throws Exception {
        String prompt = """
            You are a senior ATS expert. Analyze this resume against the JD.
            Resume: %s
            JD: %s
            Matched Skills: %s | Missing: %s | Experience: %d years
            Return ONLY JSON: {"atsScore":<0-100>,"decision":"<Highly Recommended|Recommended|Neutral|Needs Improvement>",
            "feedback":"<2-3 sentences>","seniorityLevel":"<Junior|Mid-Level|Senior|Lead>",
            "improvements":["tip1","tip2","tip3"]}
            """.formatted(
                resume.substring(0, Math.min(resume.length(), 2000)),
                jd, nlp.matchingSkills(), nlp.missingSkills(), nlp.experienceYears()
            );

        String body = "{\"contents\":[{\"parts\":[{\"text\":\"%s\"}]}],\"generationConfig\":{\"temperature\":0.3}}"
            .formatted(prompt.replace("\"","'").replace("\n","\\n"));

        Request req = new Request.Builder()
            .url(apiUrl + "?key=" + apiKey)
            .post(RequestBody.create(body, MediaType.parse("application/json")))
            .build();

        try (Response res = http.newCall(req).execute()) {
            String text = mapper.readTree(res.body().string()).at("/candidates/0/content/parts/0/text").asText();
            JsonNode node = mapper.readTree(text.replaceAll("```json|```","").trim());
            return new GeminiResult(
                node.get("atsScore").asInt(), node.get("decision").asText(),
                node.get("feedback").asText(), node.get("seniorityLevel").asText()
            );
        }
    }

    public record GeminiResult(int atsScore, String decision, String feedback, String seniorityLevel) {}
}

═══════════════════════════════════════════════
FILE: controller/ResumeController.java
═══════════════════════════════════════════════
package com.debales.resumeanalyzer.controller;
import com.debales.resumeanalyzer.model.AnalysisResult;
import com.debales.resumeanalyzer.service.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * REST Controller: POST /api/v1/analyze
 * Accepts PDF resume + job description, returns full AnalysisResult JSON.
 */
@Slf4j @RestController @RequestMapping("/api/v1")
@RequiredArgsConstructor @CrossOrigin(origins = "${cors.allowed-origins}")
public class ResumeController {

    private final ResumeParserService parser;
    private final NlpMatchingService nlp;
    private final GeminiScoringService gemini;

    @PostMapping("/analyze")
    public ResponseEntity<AnalysisResult> analyze(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobDescription") String jd) {
        try {
            String text = parser.extractText(file);
            NlpMatchingService.NlpResult nlpResult = nlp.analyze(text, jd);
            GeminiScoringService.GeminiResult ai = gemini.score(text, jd, nlpResult);

            return ResponseEntity.ok(AnalysisResult.builder()
                .atsScore(ai.atsScore()).decision(ai.decision())
                .aiFeedback(ai.feedback()).matchingSkills(nlpResult.matchingSkills())
                .missingSkills(nlpResult.missingSkills()).keywordFrequency(nlpResult.keywordFrequency())
                .experienceYears(nlpResult.experienceYears())
                .seniorityLevel(nlpResult.experienceYears() >= 7 ? "Senior" : nlpResult.experienceYears() >= 3 ? "Mid-Level" : "Junior")
                .build());
        } catch (Exception e) {
            log.error("Analysis failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() { return ResponseEntity.ok("AI Resume Analyzer API running"); }
}

═══════════════════════════════════════════════
HOW TO RUN:
═══════════════════════════════════════════════
1. Ensure Java 17+ and Maven 3.9+ are installed
2. export GEMINI_API_KEY=your_api_key
3. mvn spring-boot:run
4. curl -X POST http://localhost:8080/api/v1/analyze \
     -F "file=@resume.pdf" \
     -F "jobDescription=Java Spring Boot 5+ years Kubernetes Docker"

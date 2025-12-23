package com.ssok.movequote.ssok.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ssok.movequote.ssok.client.FastApiClient;
import com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;

import lombok.RequiredArgsConstructor;

/**
 * Gemini AI 분석 API Controller
 * 프론트엔드 → Spring Boot → FastAPI → Gemini AI
 */
@RestController
@RequestMapping("/api/v1/gemini")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GeminiController {

    private static final Logger log = LoggerFactory.getLogger(GeminiController.class);

    private final FastApiClient fastApiClient;

    /**
     * 견적 요청 난이도 분석
     * POST /api/v1/gemini/analyze-request-complexity
     * 
     * @param request 난이도 분석 요청 데이터
     * @return Gemini AI 분석 결과 (난이도, 스코어, 태그, 추천사항 등)
     */
    @PostMapping("/analyze-request-complexity")
    public ResponseEntity<GeminiRequestAnalysisResult> analyzeRequestComplexity(
            @RequestBody ComplexityAnalysisRequest request) {
        try {
            log.info("📊 [Gemini] 난이도 분석 요청 받음: moveType={}, volumeInfo={}",
                    request.getMoveType(), request.getVolumeInfo());

            // FastAPI를 통해 Gemini AI 분석 수행
            GeminiRequestAnalysisResult result = fastApiClient.analyzeRequestComplexity(request);

            log.info("✅ [Gemini] 난이도 분석 완료: difficultyLevel={}, score={}",
                    result.getDifficultyLevel(), result.getDifficultyScore());

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("❌ [Gemini] 난이도 분석 실패", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}

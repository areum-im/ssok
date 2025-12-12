package com.ssok.movequote.ssok.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.LayoutResponse;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import com.ssok.movequote.ssok.service.LayoutService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/layouts")
@RequiredArgsConstructor
public class LayoutController {

    private final LayoutService layoutService;

    /**
     * POST /api/v1/layouts : 3D 배치도 저장 (JSON)
     *
     * @AuthenticationPrincipal을 사용하여 JWT에서 추출된 사용자 정보를 가져옵니다.
     */
    @PostMapping
    public ResponseEntity<LayoutResponse> saveLayout(
            @Valid @RequestBody LayoutSaveRequest request,
            @AuthenticationPrincipal User user) { // JWT 인증 성공 시 Spring Security Context에서 User 객체 주입

        // 인증된 사용자 ID를 서비스 로직에 전달합니다.
        LayoutResponse response = layoutService.saveLayout(request, user.getId());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * POST /api/v1/layouts/upload : 3D 배치도 업로드 (FastAPI 연동)
     * 
     * 💡 비회원도 사용 가능: 비회원의 경우 레이아웃 데이터만 응답 반환 (DB 저장 안 함)
     */
    @PostMapping("/upload")
    public ResponseEntity<LayoutResponse> uploadLayout(
            @RequestPart("file") MultipartFile file,
            @RequestPart("metadata") @Valid LayoutSaveRequest request,
            @AuthenticationPrincipal(errorOnInvalidType = false) User user // 💡 인증 실패 시 null 허용
    ) {
        // 인증된 사용자의 경우 userId 사용, 비회원은 null
        String userId = (user != null) ? user.getId() : null;
        LayoutResponse response = layoutService.uploadLayout(file, request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/v1/layouts/{id} : 특정 배치도 데이터 조회
     */
    @GetMapping("/{id}")
    public ResponseEntity<LayoutResponse> getLayout(
            @PathVariable String id,
            @AuthenticationPrincipal User user
    ) {
        LayoutResponse response = layoutService.getLayout(id, user);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/v1/layouts : 내 배치도 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<LayoutResponse>> getMyLayouts(
            @AuthenticationPrincipal User user
    ) {
        List<LayoutResponse> responses = layoutService.getMyLayouts(user.getId());
        return ResponseEntity.ok(responses);
    }

    /**
     * DELETE /api/v1/layouts/{id} : 특정 배치도 삭제
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLayout(
            @PathVariable String id,
            @AuthenticationPrincipal User user
    ) {
        layoutService.deleteLayout(id, user.getId());
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    /**
     * PUT /api/v1/layouts/{id} : 3D 배치도 수정
     */
    @PutMapping("/{id}")
    public ResponseEntity<LayoutResponse> updateLayout(
            @PathVariable String id,
            @RequestBody @Valid LayoutSaveRequest request,
            @AuthenticationPrincipal User user
    ) {
        LayoutResponse response = layoutService.updateLayout(id, request, user.getId());
        return ResponseEntity.ok(response);
    }
}

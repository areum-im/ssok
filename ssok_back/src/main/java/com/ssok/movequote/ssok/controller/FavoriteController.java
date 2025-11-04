package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.FavoriteResponse;
import com.ssok.movequote.ssok.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    /**
     * POST /api/v1/favorites/{partnerId} : 파트너 찜하기
     */
    @PostMapping("/{partnerId}")
    public ResponseEntity<Void> addFavorite(
            @PathVariable String partnerId,
            @AuthenticationPrincipal User user) {
        favoriteService.addFavorite(user.getId(), partnerId);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * DELETE /api/v1/favorites/{partnerId} : 파트너 찜 취소하기
     */
    @DeleteMapping("/{partnerId}")
    public ResponseEntity<Void> removeFavorite(
            @PathVariable String partnerId,
            @AuthenticationPrincipal User user) {
        favoriteService.removeFavorite(user.getId(), partnerId);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/v1/favorites/my : 내가 찜한 파트너 목록 조회
     */
    @GetMapping("/my")
    public ResponseEntity<List<FavoriteResponse>> getMyFavorites(@AuthenticationPrincipal User user) {
        List<FavoriteResponse> myFavorites = favoriteService.getMyFavorites(user.getId());
        return ResponseEntity.ok(myFavorites);
    }
}

package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Layout;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface LayoutRepository extends MongoRepository<Layout,String> {
  // 특정 사용자 모든 레이아웃 목록 조회
  List<Layout> findAllByUserIdOrderByCreatedAtDesc(String userId);
}

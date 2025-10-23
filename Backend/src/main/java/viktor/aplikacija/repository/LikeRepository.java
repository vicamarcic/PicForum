package viktor.aplikacija.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import viktor.aplikacija.model.Like;

import java.util.UUID;

@Repository
public interface LikeRepository extends JpaRepository<Like,Long> {
    long countByFileId(UUID fileId);

    Like findByUserIdAndFileId(Long userId, UUID fileId);

    boolean existsByFile_IdAndUser_Id(UUID fileId, Long userId);
}

package viktor.aplikacija.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import viktor.aplikacija.model.File;
import viktor.aplikacija.model.Like;
import viktor.aplikacija.model.User;
import viktor.aplikacija.repository.FileRepository;
import viktor.aplikacija.repository.LikeRepository;
import viktor.aplikacija.repository.UserRepository;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class LikeService {

    @Autowired
    private LikeRepository likeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileRepository fileRepository;

    public Like saveLike(Long userId, UUID fileId) {
        User user = userRepository.findById(userId).orElseThrow(()->new RuntimeException("User not found"));
        File file = fileRepository.findById(fileId).orElseThrow(()->new RuntimeException("Picture not found"));

        Like like = new Like();
        like.setUser(user);
        like.setFile(file);

        return likeRepository.save(like);
    }

    public void removeLike(Long userId, UUID fileId) {
        Like like = likeRepository.findByUserIdAndFileId(userId, fileId);
        if (like != null) {
            likeRepository.delete(like);
        }
    }
    public long countLikesForPicture(UUID fileId) {
        return likeRepository.countByFileId(fileId);
    }

    public boolean hasUserLiked(UUID fileId, Long userId) {
        return likeRepository.existsByFile_IdAndUser_Id(fileId, userId);
    }
}

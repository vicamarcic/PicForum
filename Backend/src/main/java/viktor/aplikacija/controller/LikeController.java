package viktor.aplikacija.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import viktor.aplikacija.model.Like;
import viktor.aplikacija.model.User;
import viktor.aplikacija.service.LikeService;
import viktor.aplikacija.service.UserService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/likes")
public class LikeController {

    @Autowired
    private LikeService likeService;

    @Autowired
    private UserService userService;

    @PostMapping("/add")
    public ResponseEntity<?> addLike(@AuthenticationPrincipal User user,
                                     @RequestParam UUID fileId) {
        Long userId = userService.findIdByEmail(user.getEmail());
        Like saved = likeService.saveLike(userId, fileId);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/remove")
    public ResponseEntity<?> removeLike(@AuthenticationPrincipal User user, @RequestParam UUID fileId) {
        Long userId = userService.findIdByEmail(user.getEmail());
        likeService.removeLike(userId,fileId);
        return ResponseEntity.ok("Like removed");
    }

    @GetMapping("/count/picture/{fileId}")
    public ResponseEntity<Long> countLikes(@PathVariable UUID fileId){
        long count = likeService.countLikesForPicture(fileId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/{id}/liked")
    public ResponseEntity<Map<String, Boolean>> isLiked(
            @PathVariable UUID id,
            @AuthenticationPrincipal User authUser
    ) {
        if (authUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        boolean liked = likeService.hasUserLiked(id, authUser.getId());
        return ResponseEntity.ok(Map.of("liked", liked));
    }


}

package viktor.aplikacija.controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import viktor.aplikacija.model.Comment;
import viktor.aplikacija.model.CommentDTO;
import viktor.aplikacija.service.CommentService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/comments")
public class CommentController {

    @Autowired
    private CommentService commentService;

   @PostMapping("/add")
    public ResponseEntity<?> addComment(@RequestBody CommentDTO commentDTO) {
        Comment savedComment = commentService.saveComment(commentDTO.getText(), commentDTO.getUserId(), commentDTO.getFileId());
        return ResponseEntity.ok(savedComment);
    }

    @DeleteMapping("/remove/{commentId}")
    public ResponseEntity<?> removeComment(@PathVariable Long commentId){
        commentService.removeComment(commentId);
        return ResponseEntity.ok("Comment removed");
    }

    @GetMapping("/file/{fileId}/comments")
    public ResponseEntity<List<Comment>> getCommentsForFile(@PathVariable UUID fileId) {
        List<Comment> comments = commentService.getCommentsForFile(fileId);
        return ResponseEntity.ok(comments);
    }
}

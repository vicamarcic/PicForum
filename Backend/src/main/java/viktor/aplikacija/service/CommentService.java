package viktor.aplikacija.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import viktor.aplikacija.model.Comment;
import viktor.aplikacija.model.File;
import viktor.aplikacija.model.User;
import viktor.aplikacija.repository.CommentRepository;
import viktor.aplikacija.repository.FileRepository;
import viktor.aplikacija.repository.UserRepository;

import java.util.List;
import java.util.UUID;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileRepository fileRepository;

    public Comment saveComment(String text, Long userId, UUID fileId) {
        User user =  userRepository.findById(userId).orElseThrow(()->new RuntimeException("User not found"));
        File file = fileRepository.findById(fileId).orElseThrow(()->new RuntimeException("Picture not found"));

        Comment comment = new Comment();
        comment.setUser(user);
        comment.setFile(file);
        comment.setText(text);

        return commentRepository.save(comment);
    }

    public void removeComment(Long commentId) {
        commentRepository.deleteById(commentId);
    }

    public List<Comment> getCommentsForFile(UUID fileId) {
        return commentRepository.findByFileId(fileId);
    }
}

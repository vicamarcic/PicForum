package viktor.aplikacija.service;


import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import viktor.aplikacija.model.File;
import viktor.aplikacija.model.User;
import viktor.aplikacija.repository.FileRepository;
import viktor.aplikacija.repository.UserRepository;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
public class FileService {

    private final FileRepository fileRepository;
    private final UserRepository userRepository;

    public FileService(FileRepository fileRepository, UserRepository userRepository) {
        this.fileRepository = fileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public File store(MultipartFile file, String description, Long userId) throws IOException {
        String fileName = StringUtils.cleanPath(file.getOriginalFilename());

        User userRef = userRepository.getReferenceById(userId);

        File f = new File();
        f.setName(fileName);
        f.setType(file.getContentType());
        f.setDescription(description != null ? description : "");
        f.setData(file.getBytes());
        f.setUser(userRef);

        return fileRepository.save(f);
    }

    public List<File> getAllFiles() {
        return fileRepository.findAll();
    }

    public File getFile(UUID id) {
        return fileRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("File not found: " + id));
    }
    public List<File> getFilesByUserId(Long userId) {
        return fileRepository.findAllByUserId(userId);
    }

    public void deleteFile(File file) {
        fileRepository.delete(file);
    }
}

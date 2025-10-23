package viktor.aplikacija.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import viktor.aplikacija.model.File;
import viktor.aplikacija.model.ResponseFile;
import viktor.aplikacija.model.ResponseMessage;
import viktor.aplikacija.model.User;
import viktor.aplikacija.service.FileService;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/file")
public class FileController {

    @Autowired
    private FileService fileService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResponseMessage> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "description", required = false) String description,
            @AuthenticationPrincipal User authUser
    ) {
        try {
            if (authUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ResponseMessage("Not authenticated"));
            }
            fileService.store(file, description, authUser.getId());
            String message = "File uploaded successfully: " + StringUtils.cleanPath(file.getOriginalFilename());
            return ResponseEntity.ok(new ResponseMessage(message));
        } catch (Exception e) {
            String message = "Could not upload file: " + file.getOriginalFilename();
            return ResponseEntity.status(HttpStatus.EXPECTATION_FAILED).body(new ResponseMessage(message));
        }
    }

    @GetMapping("/list")
    public ResponseEntity<List<ResponseFile>> getFileList(HttpServletRequest request) {
        List<ResponseFile> files = fileService.getAllFiles()
                .stream()
                .map(dbFile -> {
                    String fileDownloadUri = ServletUriComponentsBuilder
                            .fromCurrentContextPath()
                            .path("/file/")
                            .path(dbFile.getId().toString())
                            .toUriString();

                    return new ResponseFile(
                            dbFile.getId(),
                            dbFile.getName(),
                            fileDownloadUri,
                            dbFile.getType(),
                            dbFile.getData() != null ? dbFile.getData().length : 0L,
                            dbFile.getDescription(),
                            dbFile.getUser() != null ? dbFile.getUser().getId() : null
                    );
                })
                .toList();

        return ResponseEntity.ok(files);
    }

    @GetMapping("/my")
    public ResponseEntity<List<ResponseFile>> getMyFiles(@AuthenticationPrincipal User authUser) {
        if (authUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<ResponseFile> files = fileService.getFilesByUserId(authUser.getId())
                .stream()
                .map(dbFile -> {
                    String fileDownloadUri = ServletUriComponentsBuilder
                            .fromCurrentContextPath()
                            .path("/file/")
                            .path(dbFile.getId().toString())
                            .toUriString();

                    return new ResponseFile(
                            dbFile.getId(),
                            dbFile.getName(),
                            fileDownloadUri,
                            dbFile.getType(),
                            dbFile.getData() != null ? dbFile.getData().length : 0L,
                            dbFile.getDescription(),
                            dbFile.getUser() != null ? dbFile.getUser().getId() : null
                    );
                })
                .toList();

        return ResponseEntity.ok(files);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ResponseMessage> deleteFile(@PathVariable UUID id) {
        File file = fileService.getFile(id);
        try{
            fileService.deleteFile(file);
            String message = "File deleted successfully";
            return ResponseEntity.ok(new ResponseMessage(message));
        }catch (Exception e) {
            String message = "Could not delete file";
            return ResponseEntity.status(HttpStatus.EXPECTATION_FAILED).body(new ResponseMessage(message));
        }

    }

    @GetMapping("/{id}")
    public ResponseEntity<ByteArrayResource> getFile(
            @PathVariable UUID id,
            @RequestHeader HttpHeaders headers
    ) {
        File dbFile = fileService.getFile(id);

        byte[] data = dbFile.getData();
        long total = data.length;

        MediaType mt = MediaType.parseMediaType(
                dbFile.getType() != null ? dbFile.getType() : MediaType.APPLICATION_OCTET_STREAM_VALUE
        );

        HttpHeaders resp = new HttpHeaders();
        resp.setContentType(mt);
        resp.set(HttpHeaders.ACCEPT_RANGES, "bytes");
        resp.setContentDisposition(ContentDisposition.inline().filename(dbFile.getName()).build());

        List<HttpRange> ranges = headers.getRange();
        if (ranges == null || ranges.isEmpty()) {
            resp.setContentLength(total);
            return new ResponseEntity<>(new ByteArrayResource(data), resp, HttpStatus.OK);
        } else {
            HttpRange r = ranges.get(0);
            long start = r.getRangeStart(total);
            long end   = Math.min(r.getRangeEnd(total), total - 1);
            byte[] slice = Arrays.copyOfRange(data, (int) start, (int) (end + 1));

            resp.setContentLength(slice.length);
            resp.set(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + end + "/" + total);
            return new ResponseEntity<>(new ByteArrayResource(slice), resp, HttpStatus.PARTIAL_CONTENT);
        }
    }


}

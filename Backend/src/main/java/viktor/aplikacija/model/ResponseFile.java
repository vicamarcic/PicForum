package viktor.aplikacija.model;

import java.util.UUID;

public class ResponseFile {

    private UUID id;
    private String name;
    private String url;
    private String type;
    private Long size;
    private String description;
    private Long userId;

    public ResponseFile() {}

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public void setSize(Long size) {
        this.size = size;
    }

    public ResponseFile(UUID id, String name, String url, String type, Long size, String description, Long userId) {
        this.id = id;
        this.name = name;
        this.url = url;
        this.type = type;
        this.size = size;
        this.description = description;
        this.userId = userId;
    }

    public String getName() { return name; }
    public String getUrl() { return url; }
    public String getType() { return type; }
    public long getSize() { return size; }
    public String getDescription() { return description; }
    public Long getUserId() { return userId; }

    public void setName(String name) { this.name = name; }
    public void setUrl(String url) { this.url = url; }
    public void setType(String type) { this.type = type; }
    public void setSize(long size) { this.size = size; }
    public void setDescription(String description) { this.description = description; }
    public void setUserId(Long userId) { this.userId = userId; }
}

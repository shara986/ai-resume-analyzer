@SpringBootApplication
public class ResumeanalyzerApplication {

    public static void main(String[] args) {
        SpringApplication.run(ResumeanalyzerApplication.class, args);
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}

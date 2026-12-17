package backend.bookSharing.http.springdoc;

import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.core.converter.ModelConverters;
import io.swagger.v3.core.jackson.ModelResolver;
import io.swagger.v3.core.util.Json31;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.headers.Header;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.IntegerSchema;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.StringSchema;
import io.swagger.v3.oas.models.parameters.Parameter;
import io.swagger.v3.oas.models.parameters.PathParameter;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.security.SecurityScheme;
import java.lang.annotation.Annotation;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import org.hibernate.validator.constraints.ISBN;
import org.springdoc.core.converters.ModelConverterRegistrar;
import org.springdoc.core.customizers.PropertyCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;

@Configuration
public class SpringDocConfiguration {

    /**
     * Key/reference for security schema component, found in #components/securitySchemes
     */
    static final String BEARER_SECURITY_SCHEME_REF = "bearer";

    /**
     * Key/reference for reusable response found on #components/responses, standard response for request with no
     * authentication when such is required
     */
    static final String FORBIDDEN_RESPONSE_REF = "Forbidden";

    /**
     * Key/reference for reusable path parameter, found on #components/parameters, points to an acceptable ISBN
     */
    static final String ISBN_PATH_PARAMETER_REF = "ISBN";

    private static final Parameter ISBN_PARAMETER =
            new PathParameter()
                    .name("ISBN")
                    .schema(
                            new io.swagger.v3.oas.models.media.Schema()
                                    .$ref("#/components/schemas/IsbnSchema"));

    /**
     * Key/reference for reusable query parameter, found on #components/parameters, points to an acceptable pagination
     * index
     */
    static final String PAGE_QUERY_PARAMETER_REF = "page";

    private static final Parameter PAGE_PARAMETER =
            new Parameter()
                    .in("query")
                    .name("page")
                    .required(false)
                    .description("Pagination parameter")
                    .schema(new IntegerSchema().minimum(new BigDecimal(0)));

    /**
     * @return the default response for lack of authentication
     */
    private ApiResponse forbiddenResponse() {
        io.swagger.v3.oas.models.media.Schema<?> problemDetailSchema =
                new io.swagger.v3.oas.models.media.Schema<>()
                        .$ref("#/components/schemas/ProblemDetail");

        MediaType problemDetailMediaType = new MediaType().schema(problemDetailSchema);

        Content responseContent =
                new Content().addMediaType("application/problem+json", problemDetailMediaType);

        return new ApiResponse()
                .description("Account needs bearer authentication")
                .content(responseContent);
    }

    /**
     *  <a href ="https://spec.openapis.org/oas/v3.1.1.html#security-scheme-object-0">See this link</a> to explain
     *  security scheme.
     * @return Bearer authentication security scheme, for now the only type of authentication used.
     * Todo consider changing to use to use JWT.
     * @implNote This information is placed on different place than regular parameters on the open api standard.
     * If for some reason one wants to make it a parameter placed next to others, in {@link #openApiConfiguration()}
     * place on {@link Components#addHeaders(String, Header)} a bearer header and reference it
     */
    private SecurityScheme bearerAuthScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .in(SecurityScheme.In.HEADER)
                .name("Authorization");
    }

    /**
     * Key/reference for reusable schema, found on #components/schemas
     */
    static final String ISBN_SCHEMA_REF = "IsbnSchema";

    private io.swagger.v3.oas.models.media.Schema<?> isbnSchema() {
        io.swagger.v3.oas.models.media.Schema<?> schema =
                new io.swagger.v3.oas.models.media.Schema<>();

        // Do not know what the name method is for. Not seeing it on documentation.
        // https://spec.openapis.org/oas/v3.1.0.html#xml-object
        io.swagger.v3.oas.models.media.Schema<String> Isbn10Schema = new StringSchema();
        Isbn10Schema.setPattern("^([0-9]{9})([0-9X]{1}$)");
        Isbn10Schema.setMinLength(10);
        Isbn10Schema.setMaxLength(10);
        // Isbn10Schema.name("ISBN10");
        Isbn10Schema.description("ISBN 10 string. Should respect checksum");
        Isbn10Schema.format("ISBN10");

        io.swagger.v3.oas.models.media.Schema<String> Isbn13Schema = new StringSchema();
        Isbn13Schema.setPattern("^([0-9]{13})$");
        Isbn13Schema.setMinLength(13);
        Isbn13Schema.setMaxLength(13);
        // Isbn13Schema.name("ISBN13");
        Isbn13Schema.description("ISBN 13 string. Should respect checksum");
        Isbn13Schema.format("ISBN13");

        schema.oneOf(List.of(Isbn10Schema, Isbn13Schema));

        return schema;
    }

    /**
     * Defines basic information along with reusable components.
     *
     * @implNote Some components in the schemas are set automatically, such as any complex class used as a parameter
     * on a mapping method found on any controller class. No need to re-register those
     */
    @Bean
    OpenAPI openApiConfiguration() {
        String isbnSummary =
                "This api makes use of ISBN string formats, which indicate the need to check the"
                        + " checksum";
        return new OpenAPI()
                .components(
                        new Components()
                                .addSecuritySchemes(BEARER_SECURITY_SCHEME_REF, bearerAuthScheme())
                                .addResponses(FORBIDDEN_RESPONSE_REF, forbiddenResponse())
                                .addSchemas(ISBN_SCHEMA_REF, isbnSchema())
                                // .addParameters(PAGE_QUERY_PARAMETER_REF, PAGE_PARAMETER)
                                .addParameters(ISBN_PATH_PARAMETER_REF, ISBN_PARAMETER))
                .info(
                        new Info()
                                .title("Book lending")
                                .contact(
                                        new Contact()
                                                .name("Eduardo Tavares")
                                                .email("eduardodinis3@gmail.com"))
                                .version("0.5") // required by openapi
                                .summary(
                                        "API for book lending, one where each user registers its"
                                                + " books to share with others nearby\n"
                                                + isbnSummary));
    }

    //
    //    public DelegatingMethodParameterCustomizer delegatingMethodParameterCustomizer() {
    //        return new DelegatingMethodParameterCustomizer() {
    //            @Override
    //            public void customize(MethodParameter originalParameter, MethodParameter
    // methodParameter) {
    //
    //            }
    //    }

    /**
     * A string annotated with {@link ISBN} will have the right restrictions added. Only works if the annotation is of
     * type any for now.
     */
    @Bean
    PropertyCustomizer isbnPropertyCustomizer() {
        return (prop, type) -> {
            if (type.getCtxAnnotations() != null) {

                List<Annotation> isbnList =
                        Arrays.stream(type.getCtxAnnotations())
                                .filter(
                                        annotation ->
                                                annotation.annotationType().equals(ISBN.class))
                                .toList();

                if (!isbnList.isEmpty()
                        && ((ISBN) isbnList.getFirst()).type().equals(ISBN.Type.ANY)) {

                    prop.set$schema(ISBN_SCHEMA_REF);

                    // prop.setFormat("ISBN");
                    // prop.setPattern("^([0-9]{9}|[0-9]{12})([0-9x-xX-X]{1}$)");
                    // prop.setMinLength(10);
                    // prop.setMaxLength(13);
                    // uncomment below to change description
                    // prop.description("ISBN string, either ISBN 10 or 13. Should also respect ISBN
                    // checksum");
                }
            }
            return prop;
        };
    }

    /**
     * @implNote This does not replace original ModelResolver, and is added as an element in the ModelConverter chain.
     * Given the highest precedence, it is the first bean on the list of the converters (except the original, which is placed last)
     * making it the last on the chain seen {@link ModelConverterRegistrar#ModelConverterRegistrar here} where each element
     * is placed first each time, making it being inserted backwards.
     *
     * @implSpec  Following the {@link ModelConverters#ModelConverters(boolean openapi31) ModelResolver construction},
     * assuming it is openApi31
     *
     * @return Extended class that overrides method, making all primitives required
     */
    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public ModelResolver customModelResolver() {
        ObjectMapper openapi31Mapper = Json31.mapper();
        ModelResolver replacement =
                new ModelResolver(openapi31Mapper) {
                    @Override
                    protected Schema.RequiredMode resolveRequiredMode(
                            Schema schema, JavaType javaType) {

                        if (javaType.isPrimitive()) {
                            return Schema.RequiredMode.REQUIRED;
                        }

                        return super.resolveRequiredMode(schema);
                    }
                };
        replacement.openapi31(true);

        return replacement;
    }
}

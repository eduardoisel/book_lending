package backend.bookSharing.http.springdoc;

import backend.bookSharing.http.data.IsbnString;
import io.swagger.v3.core.converter.AnnotatedType;
import io.swagger.v3.core.converter.ModelConverter;
import io.swagger.v3.core.converter.ModelConverterContext;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;
import java.util.Iterator;
import java.util.List;

/**
 * Replaces {@link StringSchema} with a oneOf value of either ISBN 10 or 13. Due to the class being passed as path
 * parameter, it avoids schema refs due to the odd results doing it otherwise (swagger and JavaScript fetch write
 * the value {@code ISBN,[actual value]} instead of just the value).
 */
// @Component
public class IsbnStringConverter implements ModelConverter {

    private Schema<?> oneOfIsbnSchema() {
        Schema<?> schema = new Schema<>();

        // Do not know what the name method is for. Not seeing it on documentation.
        // https://spec.openapis.org/oas/v3.1.0.html#xml-object
        Schema<String> Isbn10Schema = new StringSchema();
        Isbn10Schema.setPattern("^([0-9]{9})([0-9X]{1}$)");
        Isbn10Schema.setMinLength(10);
        Isbn10Schema.setMaxLength(10);
        // Isbn10Schema.name("ISBN10");
        Isbn10Schema.description("ISBN 10 string. Should respect checksum");
        Isbn10Schema.format("ISBN10");

        Schema<String> Isbn13Schema = new StringSchema();
        Isbn13Schema.setPattern("^([0-9]{13})$");
        Isbn13Schema.setMinLength(13);
        Isbn13Schema.setMaxLength(13);
        // Isbn13Schema.name("ISBN13");
        Isbn13Schema.description("ISBN 13 string. Should respect checksum");
        Isbn13Schema.format("ISBN13");

        schema.oneOf(List.of(Isbn10Schema, Isbn13Schema));

        return schema;
    }

    @Override
    public Schema<?> resolve(
            AnnotatedType type, ModelConverterContext context, Iterator<ModelConverter> chain) {

        if (type.getType() instanceof Class
                && ((Class<?>) type.getType()).getName().equals(IsbnString.class.getName())) {
            return null;
        }

        return (chain.hasNext()) ? chain.next().resolve(type, context, chain) : null;
    }
}

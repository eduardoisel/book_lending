package backend.bookSharing.http.springdoc;

import static backend.bookSharing.http.springdoc.SpringDocConfiguration.ISBN_PATH_PARAMETER_REF;

import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.parameters.Parameter;
import org.springdoc.core.customizers.OperationCustomizer;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;

/**
 * When simply using a path parameter to carry an ISBN, and letting it point to the ISBN schema,
 * this makes some tools assume the parameter should be prefixed with the text {@code ISBN,}.
 * To avoid the issue, this component will change the parameter to reference a parameter component instead, which will
 * be pointing at the original ISBN schema.
 * <p>
 * This will NOT affect request bodies, whether they are used as the whole body or one of its properties.
 *
 * @implNote The component will replace all ISBN parameters with a path parameter, despite the actual origin. Left this
 * way because there are no predicted ways to place ISBN on header or query.
 */
@Component
public class IsbnPathParameterCustomizer implements OperationCustomizer {

    private final Parameter replacement = new Parameter().$ref(ISBN_PATH_PARAMETER_REF);

    @Override
    public Operation customize(Operation operation, HandlerMethod handlerMethod) {

        if (operation.getParameters() == null) {
            return operation;
        }

        for (int i = 0; i < operation.getParameters().size(); i++) {

            Parameter parameter = operation.getParameters().get(i);

            if (parameter.getSchema() != null
                    && parameter.getSchema().get$ref() != null
                    && parameter.getSchema().get$ref().equals("#/components/schemas/IsbnString")) {

                operation.getParameters().remove(i);
                operation.getParameters().add(i, replacement);
            }
        }

        return operation;
    }
}

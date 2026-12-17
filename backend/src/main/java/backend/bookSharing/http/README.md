# Organization

```
└── 📁authentication
└── 📁configuration
└── 📁controller
└── 📁data
└── 📁returns
└── 📁springdoc
```

The folders data and returns contain data classes received and returned through the http body, respectively.

The controller folder contains the app's spring controllers.

The authentication folder contains an authentication filter and an authentication entry point for bearer authentication.
These are used on SecurityConfiguration, the class that defines which API endpoints need to be authenticated.

The springDoc folder entails is responsible for completing the openApi generation, as some things are not translated 
by default, such as authentication and authorization responses, among others. 

## Data validation

The usage of <mark>jakarta.validation</mark> annotations is not only for documentation, but for spring to check on
parsing the data from the requests.

For spring itself to validate it, never forget to use on of the following on the controller parameter:
```
jakarta.validation.@Valid;
```

This is needed on controller method parameters and complex class fields, as a way to signal that fields has more
validations inside of it.

### On path parameter transformed to class

This is being done on ISBN values as a way to attach the validation annotations, helping avoid the coder forget to place
them every time it's used on the path (which could be a lot on this project). It also helps springDoc, as a customizer 
is able to put a pattern regex for ISBN on the openapi-docs, something the [Property customizer](./springdoc/SpringDocConfiguration.java)
cannot do on param strings.

What one needs to have in mind when doing this is that not only will you need the @Valid annotation on the parameter,
in this specific cases the class itself will need the <mark>@Validated</mark> annotation (reason unknown).

### SpringDocs compatibility

Some of the annotations are recognized by springDoc, and therefore they should always be used to
automatically generate the most complete possible API. Class <mark>org.springdoc.core.utils.SchemaUtils</mark>should 
inform you of all recognized annotations, although the actual checking of annotations is done by
<mark>io.swagger.v3.core.jackson.ModelResolver</mark>.

Note: <mark>Pattern</mark> annotation for regex can be applied multiple times on the same element, and it will be
validated by spring, but this does not seem to translate to the YAML file, and may not be possible due to it allowing
only one [pattern](https://swagger.io/docs/specification/v3_0/data-models/data-types/#pattern) per parameter.

### See more

https://docs.spring.io/spring-framework/reference/core/validation.html

https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html

## Service exceptions handling

An exception handler specifically for the service exception is used to read reflection data for the response.
Possibly to be used on all expected service exceptions.

# SpringDocs

## Security exception

Security annotations such as PreAuthorize will launch an exception but not be automatically caught without help.
A personal class was used to detect the PreAuthorize annotation specifically.

## Service Exception handler customizer

The [service exceptions handler](#service-exceptions-handling) also needs the
[Service exception handler](./springdoc/ExceptionOperationCustomizer.java), this is due to the service exceptions having varied
http status and only exceptionHandlers with @ResponseStatus are automatically documented

## Required authorization

Spring security authorization control is not automatic, nor it seems possible to access the information for an endpoint
related to its necessary authentication. To circumvent this issue, data classes were created and stored in
[the project's code](./AuthorizationEndpoints.java) so it can be used easily by spring security and springDoc at the same time.

## ISBN handling

This api accepts an ISBN parameter, which can be of length 10 or 13. This ISBN ought to be marked with its special 
format, one not specified by the openApi standard (used to denote the need of checking the checksum), along with making 
use of oneOf due to the 2 possible types of input. Hibernate already provides an ISBN annotation to check the validity,
one must make springDoc recognize it.

### Using ISBN as path parameter

When simply using a path parameter to carry an ISBN, and letting it point to the ISBN schema, 
this can make tools (seen Swagger requests, JavaScript frontend) assume the parameter should be prefixed with the text 
<mark>ISBN,</mark>. To avoid this, one can either copy the schema every time instead of referencing it, or reference
a parameter component instead, which will be pointing at the original ISBN schema. Due to the nature of the parameter 
component, the reference will mark the origin of the parameter (query, path, header).

# Caching (NOT HTTP cache)

Implementation of caching using [CaffeineCacheManager](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/cache/caffeine/CaffeineCacheManager.html).
Used [this repo as starting example](https://github.com/abhi9720/BankingPortal-API). If one wants other caches, see  
[this link](https://medium.com/@alxkm/effective-cache-management-in-spring-boot-applications-22f06f92db70).

Annotation [Cacheable](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/cache/annotation/Cacheable.html)
and others related on the cached methods are used.

## Caching Implementation
When defining the [cache configuration](./cache/CacheConfiguration.java), every single string set in the value
field of the related annotations must be added explicitly to the Caffeine cache manager. Not doing so will lead to an
exception being thrown when calling to that api endpoint.

Annotations have fields that use [spring Expression Language](https://docs.spring.io/spring-framework/reference/core/expressions.html).
You can use them to indicate when caching should not be applied. For example, when browsing books (which cannot be
removed from the database, at least so far), the only condition that may deprecate a list of returned books is more books
being added, either leading to the page being completed or a next page being created. With these fields, we can say the cache
should not save the value if the ListedData.hasNextPage() method call is false.

# HTTP cache (Etag)

While the previous cache replaces method calls by the cache value, as long as java annotations do not indicate to not 
save it, this section relates to [http caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching#validation),
specifically using Etag. Implementation is done by spring filter ShallowEtagHeaderFilter, set to be applied to all the
API GET methods (restricted to get methods by the filter itself, aas they are the only ones to use http cache).

Once you request data from the server, the response will include header Etag. If the next request includes the header
value on the request header [If-None-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match),
the filter will generate the Etag again from the retrieved data and compare it to the one received on the request. On
match, it will automatically switch to sending a "Not modified" status response, with an empty body as client should have
its previous value cached.
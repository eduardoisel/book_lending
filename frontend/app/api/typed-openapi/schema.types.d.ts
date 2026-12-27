
  export namespace Schemas {
    // <Schemas>
  export type IsbnSchema = (string | string)
export type FieldError = Partial<{ field: string, message: string }>
export type ValidationProblemDetail = { type?: string, title?: string, status: number, detail?: string, instance?: string, properties?: Record<string, unknown>, validationIssues?: Array<FieldError> }
export type ProblemDetail = { type?: string, title?: string, status: number, detail?: string, instance?: string, properties?: Record<string, unknown> }
export type UserLogin = { email: string, password: string }
/**
 * Information necessary to authenticate
 */
export type LoginToken = {
  /**
   * the bearer token
   */
  token: string;
}
/**
 * data class with information necessary to create user
 */
export type UserCreation = {
  /**
   * email to be associated to user, cannot be in use for another account at the same time
   */
  email: string;
  /**
   * clear password to use on login
   */
  password: string;
  /**
   * x coordinate of user location
   */
  x: number;
  /**
   * y coordinate of user location
   */
  y: number;
}
/**
 * Information about a book
 */
export type BookDto = {
  /**
   * unique identifier for the book.
   */
  id: number;
  /**
   * book's ISBN 10.
   */
  isbn10?: string;
  /**
   * book's ISBN 13.
   */
  isbn13: string;
  /**
   * The book's title
   */
  title: string;
  /**
   * language the book is written on
   */
  language: ("English" | "Portuguese" | "Spanish" | "French" | "German" | "Russian" | "Japanese" | "Italian" | "Hebrew" | "Hungarian" | "Danish");
}
export type RequestCreation = {
  /**
   * book identifier, either 10 or 13 numbers. Should also respect checksum
   */
  isbn: string;
  /**
   * unique identifier of book's owner
   */
  ownerEmail: string;
  /**
   * Duration of request
   */
  timeInDays: number;
}
export type LendCreation = {
  /**
   * book identifier, either 10 or 13 numbers
   */
  isbn: string;
  /**
   * unique identifier of book's requester
   */
  receiverEmail: string;
}
/**
 * Listed data, possibly not complete.
 */
export type ListedDataBookDto = {
  /**
   * This slice of the data
   */
  data: Array<BookDto>;
  /**
   * has more data to retrieve
   */
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
}
export type UserDto = {
  /**
   * unique identifier for the user
   */
  id: number;
  /**
   * user's email/username
   */
  email: string;
  /**
   * user's x coordinate
   */
  x: number;
  /**
   * user's y coordinate
   */
  y: number;
}
/**
 * Information about requests of specific user's owned book
 */
export type RequestsOfOwnership = {
  requester: UserDto;
  /**
   * date request was first made
   */
  date: string;
  /**
   * duration of request in days
   */
  requestDuration: number;
}
/**
 * Listed data, possibly not complete.
 */
export type ListedDataRequestsOfOwnership = {
  /**
   * This slice of the data
   */
  data: Array<RequestsOfOwnership>;
  /**
   * has more data to retrieve
   */
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
}
/**
 * Listed data, possibly not complete.
 */
export type ListedDataUserDto = {
  /**
   * This slice of the data
   */
  data: Array<UserDto>;
  /**
   * has more data to retrieve
   */
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
}

    // </Schemas>
    }
  
  export namespace Endpoints {
  // <Endpoints>
  
  /**
 * Add book identified by ISBN to list of owned books
 */
export type post_AddBookOwned = {
      method: "POST",
      path: "/users/owned/{ISBN}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        path:  { ISBN: Schemas.IsbnSchema },
        
        
        
          }
      responses: {200: unknown,
400: Schemas.ProblemDetail,
401: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * Block blacklist email from the API
 */
export type post_AddBlacklist = {
      method: "POST",
      path: "/users/blacklist/{email}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        path:  { email: string },
        
        
        
          }
      responses: {200: unknown,
401: Schemas.ProblemDetail,
403: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
export type post_Login = {
      method: "POST",
      path: "/userAuth/login",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.UserLogin,
          }
      responses: {201: Schemas.LoginToken,
400: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
export type post_CreateUser = {
      method: "POST",
      path: "/userAuth/createUser",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.UserCreation,
          }
      responses: {201: Schemas.LoginToken,
400: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * todo: to remove, service should check and add the book to the database by itself whenever specifically requested
 *  Add a book to the system so it can be recognized, by giving an id and letting the server check if it exists
 */
export type post_PostBook = {
      method: "POST",
      path: "/books/{ISBN}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        path:  { ISBN: Schemas.IsbnSchema },
        
        
        
          }
      responses: {201: Schemas.BookDto,
400: Schemas.ProblemDetail,
401: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
export type post_RequestBook = {
      method: "POST",
      path: "/books/request",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.RequestCreation,
          }
      responses: {200: unknown,
400: Schemas.ProblemDetail,
401: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
export type post_LendBook = {
      method: "POST",
      path: "/books/lend",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.LendCreation,
          }
      responses: {200: unknown,
401: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * Get list of books owned by a user
 */
export type get_BooksOwned = {
      method: "GET",
      path: "/users/ownedBy/{userId}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query?:  Partial<{ page: number }>,
        path:  { userId: number },
        header?:  Partial<{ ETag: string }>,
        
        
          }
      responses: {200: Schemas.ListedDataBookDto,
304: unknown,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * Gets requests of book owned by user
 */
export type get_BookRequests = {
      method: "GET",
      path: "/users/ownedBy/{userId}/requests/{bookId}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query?:  Partial<{ page: number }>,
        path:  { userId: number, bookId: number },
        header?:  Partial<{ ETag: string }>,
        
        
          }
      responses: {200: Schemas.ListedDataRequestsOfOwnership,
304: unknown,
400: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * Get owners of a specific book
 */
export type get_GetBookOwners = {
      method: "GET",
      path: "/books/owners/{ISBN}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query?:  Partial<{ page: number }>,
        path:  { ISBN: Schemas.IsbnSchema },
        header?:  Partial<{ ETag: string }>,
        
        
          }
      responses: {200: Schemas.ListedDataUserDto,
304: unknown,
401: Schemas.ProblemDetail,
404: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
/**
 * General list book search by segments
 */
export type get_GetBooks = {
      method: "GET",
      path: "/books/",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query?:  Partial<{ page: number }>,
        
        header?:  Partial<{ ETag: string }>,
        
        
          }
      responses: {200: Schemas.ListedDataBookDto,
304: unknown,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }
export type delete_Logout = {
      method: "DELETE",
      path: "/userAuth/logout",
      requestFormat: "json",
      responseFormat: "json",
      parameters: never,
      responses: {200: unknown,
401: Schemas.ProblemDetail,
422: Schemas.ValidationProblemDetail,
500: Schemas.ProblemDetail,
},
      
    }

  // </Endpoints>
  }
  
  
     // <EndpointByMethod>
     export type EndpointByMethod = {
     post: {
           "/users/owned/{ISBN}": Endpoints.post_AddBookOwned,
"/users/blacklist/{email}": Endpoints.post_AddBlacklist,
"/userAuth/login": Endpoints.post_Login,
"/userAuth/createUser": Endpoints.post_CreateUser,
"/books/{ISBN}": Endpoints.post_PostBook,
"/books/request": Endpoints.post_RequestBook,
"/books/lend": Endpoints.post_LendBook
         },
get: {
           "/users/ownedBy/{userId}": Endpoints.get_BooksOwned,
"/users/ownedBy/{userId}/requests/{bookId}": Endpoints.get_BookRequests,
"/books/owners/{ISBN}": Endpoints.get_GetBookOwners,
"/books/": Endpoints.get_GetBooks
         },
delete: {
           "/userAuth/logout": Endpoints.delete_Logout
         }
     }
     
     // </EndpointByMethod>
     

    // <EndpointByMethod.Shorthands>
    export type PostEndpoints = EndpointByMethod["post"]
export type GetEndpoints = EndpointByMethod["get"]
export type DeleteEndpoints = EndpointByMethod["delete"]
    // </EndpointByMethod.Shorthands>
    